import math
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import and_, exists, or_, select
from sqlalchemy.orm import Session, selectinload

from auth import get_optional_user, require_host
from database import get_db
from models import Booking, Listing, ListingImage, Review, User, Wishlist
from schemas import (
    HostDashboardOut,
    ListingCardOut,
    ListingCreate,
    ListingDetailOut,
    ListingUpdate,
    PaginatedListingsOut,
)
from serializers import serialize_booking, serialize_listing_card, serialize_listing_detail

router = APIRouter(prefix="/api/listings", tags=["Listings"])


def _get_wishlisted_ids(db: Session, user: User | None) -> set[int]:
    if not user:
        return set()
    rows = db.scalars(select(Wishlist.listing_id).where(Wishlist.user_id == user.id)).all()
    return set(rows)


def _load_listing_or_404(db: Session, listing_id: int) -> Listing:
    stmt = (
        select(Listing)
        .options(
            selectinload(Listing.images),
            selectinload(Listing.host),
            selectinload(Listing.reviews).selectinload(Review.author),
            selectinload(Listing.bookings),
        )
        .where(Listing.id == listing_id)
    )
    listing = db.scalar(stmt)
    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Listing not found.",
        )
    return listing


@router.get("", response_model=PaginatedListingsOut)
def list_listings(
    search: str | None = Query(default=None, description="Search city, state, country, or title"),
    category: str | None = Query(default=None),
    check_in: date | None = Query(default=None),
    check_out: date | None = Query(default=None),
    guests: int | None = Query(default=None, ge=1),
    min_price: int | None = Query(default=None, ge=0),
    max_price: int | None = Query(default=None, ge=0),
    property_type: str | None = Query(default=None, description="Comma-separated property types"),
    min_bedrooms: int | None = Query(default=None, ge=0),
    min_beds: int | None = Query(default=None, ge=0),
    min_bathrooms: float | None = Query(default=None, ge=0),
    amenities: str | None = Query(default=None, description="Comma-separated required amenities"),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=12, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    stmt = (
        select(Listing)
        .options(
            selectinload(Listing.images),
            selectinload(Listing.host),
            selectinload(Listing.reviews),
        )
        .where(Listing.is_active.is_(True))
    )

    if search and search.strip():
        term = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                Listing.city.ilike(term),
                Listing.state.ilike(term),
                Listing.country.ilike(term),
                Listing.title.ilike(term),
                Listing.address.ilike(term),
            )
        )

    if category and category.strip() and category.strip().lower() != "all":
        stmt = stmt.where(Listing.category == category.strip())

    if guests is not None:
        stmt = stmt.where(Listing.max_guests >= guests)

    if min_price is not None:
        stmt = stmt.where(Listing.price_per_night >= min_price)

    if max_price is not None:
        stmt = stmt.where(Listing.price_per_night <= max_price)

    if property_type and property_type.strip():
        types = [pt.strip() for pt in property_type.split(",") if pt.strip()]
        if types:
            stmt = stmt.where(Listing.property_type.in_(types))

    if min_bedrooms is not None and min_bedrooms > 0:
        stmt = stmt.where(Listing.bedrooms >= min_bedrooms)

    if min_beds is not None and min_beds > 0:
        stmt = stmt.where(Listing.beds >= min_beds)

    if min_bathrooms is not None and min_bathrooms > 0:
        stmt = stmt.where(Listing.bathrooms >= min_bathrooms)

    if check_in and check_out:
        if check_in >= check_out:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Check-out date must be after check-in date.",
            )
        overlap_exists = exists(
            select(Booking.id).where(
                and_(
                    Booking.listing_id == Listing.id,
                    Booking.status == "confirmed",
                    Booking.check_in < check_out,
                    Booking.check_out > check_in,
                )
            )
        )
        stmt = stmt.where(~overlap_exists)

    stmt = stmt.order_by(Listing.created_at.desc(), Listing.id.asc())
    candidates = list(db.scalars(stmt).all())

    # Filter by required amenities (JSON list containment) accurately before pagination
    if amenities and amenities.strip():
        required_amenities = [a.strip().lower() for a in amenities.split(",") if a.strip()]
        if required_amenities:
            candidates = [
                item
                for item in candidates
                if set(required_amenities).issubset({a.lower() for a in (item.amenities or [])})
            ]

    total = len(candidates)
    total_pages = max(1, math.ceil(total / limit)) if total > 0 else 1
    start = (page - 1) * limit
    page_items = candidates[start : start + limit]

    wishlisted_ids = _get_wishlisted_ids(db, current_user)
    serialized = [serialize_listing_card(item, wishlisted_ids) for item in page_items]

    return PaginatedListingsOut(
        items=serialized,
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages,
        has_more=(start + limit) < total,
    )


@router.get("/host/dashboard", response_model=HostDashboardOut)
def get_host_dashboard(
    current_user: User = Depends(require_host),
    db: Session = Depends(get_db),
):
    host_listings = list(
        db.scalars(
            select(Listing)
            .options(
                selectinload(Listing.images),
                selectinload(Listing.host),
                selectinload(Listing.reviews),
            )
            .where(Listing.host_id == current_user.id)
            .order_by(Listing.created_at.desc())
        ).all()
    )

    listing_ids = [listing.id for listing in host_listings]
    incoming_bookings: list[Booking] = []
    if listing_ids:
        incoming_bookings = list(
            db.scalars(
                select(Booking)
                .options(
                    selectinload(Booking.listing).selectinload(Listing.images),
                    selectinload(Booking.listing).selectinload(Listing.host),
                    selectinload(Booking.guest),
                )
                .where(Booking.listing_id.in_(listing_ids))
                .order_by(Booking.created_at.desc())
            ).all()
        )

    confirmed = [b for b in incoming_bookings if b.status == "confirmed"]
    total_revenue = sum(b.total_price for b in confirmed)
    wishlisted_ids = _get_wishlisted_ids(db, current_user)

    return HostDashboardOut(
        total_listings=len(host_listings),
        active_listings=sum(1 for l in host_listings if l.is_active),
        total_bookings=len(incoming_bookings),
        confirmed_bookings=len(confirmed),
        total_revenue=total_revenue,
        listings=[serialize_listing_card(l, wishlisted_ids) for l in host_listings],
        incoming_bookings=[serialize_booking(b) for b in incoming_bookings],
    )


@router.get("/{listing_id}", response_model=ListingDetailOut)
def get_listing_detail(
    listing_id: int,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    listing = _load_listing_or_404(db, listing_id)
    wishlisted_ids = _get_wishlisted_ids(db, current_user)
    return serialize_listing_detail(listing, wishlisted_ids)


@router.post("", response_model=ListingDetailOut, status_code=status.HTTP_201_CREATED)
def create_listing(
    payload: ListingCreate,
    current_user: User = Depends(require_host),
    db: Session = Depends(get_db),
):
    listing = Listing(
        host_id=current_user.id,
        title=payload.title.strip(),
        description=payload.description.strip(),
        category=payload.category.strip(),
        property_type=payload.property_type.strip(),
        city=payload.city.strip(),
        state=payload.state.strip(),
        country=payload.country.strip(),
        address=payload.address.strip(),
        latitude=payload.latitude,
        longitude=payload.longitude,
        price_per_night=payload.price_per_night,
        cleaning_fee=payload.cleaning_fee,
        max_guests=payload.max_guests,
        bedrooms=payload.bedrooms,
        beds=payload.beds,
        bathrooms=payload.bathrooms,
        amenities=payload.amenities,
        is_active=payload.is_active,
    )
    db.add(listing)
    db.flush()

    for order, url in enumerate(payload.image_urls):
        db.add(
            ListingImage(
                listing_id=listing.id,
                url=url,
                display_order=order,
                is_cover=(order == 0),
            )
        )

    db.commit()
    created = _load_listing_or_404(db, listing.id)
    return serialize_listing_detail(created)


@router.put("/{listing_id}", response_model=ListingDetailOut)
def update_listing(
    listing_id: int,
    payload: ListingUpdate,
    current_user: User = Depends(require_host),
    db: Session = Depends(get_db),
):
    listing = _load_listing_or_404(db, listing_id)
    if listing.host_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only edit your own listings.",
        )

    update_data = payload.model_dump(exclude_unset=True, exclude={"image_urls"})
    for field, value in update_data.items():
        if isinstance(value, str):
            value = value.strip()
        setattr(listing, field, value)

    if payload.image_urls is not None:
        cleaned_urls = [u.strip() for u in payload.image_urls if u and u.strip()]
        if not cleaned_urls:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="At least one valid image URL is required.",
            )
        listing.images.clear()
        db.flush()
        for order, url in enumerate(cleaned_urls):
            listing.images.append(
                ListingImage(
                    listing_id=listing.id,
                    url=url,
                    display_order=order,
                    is_cover=(order == 0),
                )
            )

    db.commit()
    updated = _load_listing_or_404(db, listing.id)
    wishlisted_ids = _get_wishlisted_ids(db, current_user)
    return serialize_listing_detail(updated, wishlisted_ids)


@router.delete("/{listing_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_listing(
    listing_id: int,
    current_user: User = Depends(require_host),
    db: Session = Depends(get_db),
):
    listing = db.get(Listing, listing_id)
    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Listing not found.",
        )
    if listing.host_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own listings.",
        )
    db.delete(listing)
    db.commit()
    return None
