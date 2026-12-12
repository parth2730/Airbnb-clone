from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import and_, select
from sqlalchemy.orm import Session, selectinload

from auth import get_current_user
from database import get_db
from models import Booking, Listing, User
from schemas import AvailabilityOut, BookingCreate, BookingOut
from serializers import get_confirmed_booked_ranges, serialize_booking

router = APIRouter(prefix="/api/bookings", tags=["Bookings"])


def _load_booking_or_404(db: Session, booking_id: int) -> Booking:
    booking = db.scalar(
        select(Booking)
        .options(
            selectinload(Booking.listing).selectinload(Listing.images),
            selectinload(Booking.listing).selectinload(Listing.host),
            selectinload(Booking.guest),
        )
        .where(Booking.id == booking_id)
    )
    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found.",
        )
    return booking


@router.get("/availability/{listing_id}", response_model=AvailabilityOut)
def get_listing_availability(listing_id: int, db: Session = Depends(get_db)):
    listing = db.scalar(
        select(Listing)
        .options(selectinload(Listing.bookings))
        .where(Listing.id == listing_id)
    )
    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Listing not found.",
        )
    booked_ranges, unavailable_dates = get_confirmed_booked_ranges(listing.bookings)
    return AvailabilityOut(
        listing_id=listing_id,
        booked_ranges=booked_ranges,
        unavailable_dates=unavailable_dates,
    )


@router.post("", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
def create_booking(
    payload: BookingCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    listing = db.get(Listing, payload.listing_id)
    if not listing or not listing.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Listing not found or unavailable.",
        )

    if payload.check_in < date.today():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Check-in date cannot be in the past.",
        )

    if payload.check_in >= payload.check_out:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Check-out date must be after check-in date.",
        )

    if payload.guests_count > listing.max_guests:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"This property allows a maximum of {listing.max_guests} guests.",
        )

    overlapping = db.scalar(
        select(Booking).where(
            and_(
                Booking.listing_id == payload.listing_id,
                Booking.status == "confirmed",
                Booking.check_in < payload.check_out,
                Booking.check_out > payload.check_in,
            )
        )
    )
    if overlapping:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"Selected dates conflict with an existing reservation "
                f"({overlapping.check_in.isoformat()} to {overlapping.check_out.isoformat()}). "
                "Please choose different dates."
            ),
        )

    nights = (payload.check_out - payload.check_in).days
    nightly_rate = listing.price_per_night
    subtotal = nightly_rate * nights
    cleaning_fee = listing.cleaning_fee
    service_fee = round(subtotal * 0.12)
    total_price = subtotal + cleaning_fee + service_fee

    booking = Booking(
        listing_id=listing.id,
        guest_id=current_user.id,
        check_in=payload.check_in,
        check_out=payload.check_out,
        guests_count=payload.guests_count,
        nightly_rate=nightly_rate,
        nights=nights,
        cleaning_fee=cleaning_fee,
        service_fee=service_fee,
        total_price=total_price,
        status="confirmed",
        payment_method=payload.payment_method,
    )
    db.add(booking)
    db.commit()

    created = _load_booking_or_404(db, booking.id)
    return serialize_booking(created)


@router.get("/my-trips", response_model=list[BookingOut])
def get_my_trips(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    bookings = db.scalars(
        select(Booking)
        .options(
            selectinload(Booking.listing).selectinload(Listing.images),
            selectinload(Booking.listing).selectinload(Listing.host),
            selectinload(Booking.guest),
        )
        .where(Booking.guest_id == current_user.id)
        .order_by(Booking.check_in.desc(), Booking.created_at.desc())
    ).all()
    return [serialize_booking(b) for b in bookings]


@router.patch("/{booking_id}/cancel", response_model=BookingOut)
def cancel_booking(
    booking_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    booking = _load_booking_or_404(db, booking_id)
    is_guest = booking.guest_id == current_user.id
    is_host = booking.listing and booking.listing.host_id == current_user.id
    if not (is_guest or is_host):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to cancel this reservation.",
        )

    if booking.status == "cancelled":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This reservation is already cancelled.",
        )

    booking.status = "cancelled"
    db.commit()
    db.refresh(booking)
    return serialize_booking(booking)
