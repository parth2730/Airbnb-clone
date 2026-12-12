from datetime import date, timedelta

from models import Booking, Listing, Review, User
from schemas import (
    BookedDateRange,
    BookingListingSummary,
    BookingOut,
    ListingCardOut,
    ListingDetailOut,
    ListingImageOut,
    RatingBreakdownOut,
    ReviewOut,
    UserSummary,
)


def compute_rating_breakdown(reviews: list[Review]) -> RatingBreakdownOut:
    count = len(reviews)
    if count == 0:
        return RatingBreakdownOut(
            overall=0.0,
            count=0,
            cleanliness=0.0,
            accuracy=0.0,
            checkin=0.0,
            communication=0.0,
            location=0.0,
            value=0.0,
        )

    return RatingBreakdownOut(
        overall=round(sum(r.rating for r in reviews) / count, 2),
        count=count,
        cleanliness=round(sum(r.cleanliness for r in reviews) / count, 2),
        accuracy=round(sum(r.accuracy for r in reviews) / count, 2),
        checkin=round(sum(r.checkin for r in reviews) / count, 2),
        communication=round(sum(r.communication for r in reviews) / count, 2),
        location=round(sum(r.location for r in reviews) / count, 2),
        value=round(sum(r.value for r in reviews) / count, 2),
    )


def get_confirmed_booked_ranges(bookings: list[Booking]) -> tuple[list[BookedDateRange], list[str]]:
    today = date.today()
    booked_ranges: list[BookedDateRange] = []
    unavailable_set: set[str] = set()

    for booking in bookings:
        if booking.status != "confirmed":
            continue
        if booking.check_out <= today:
            continue
        booked_ranges.append(BookedDateRange(check_in=booking.check_in, check_out=booking.check_out))
        cursor = max(booking.check_in, today)
        while cursor < booking.check_out:
            unavailable_set.add(cursor.isoformat())
            cursor += timedelta(days=1)

    booked_ranges.sort(key=lambda r: r.check_in)
    return booked_ranges, sorted(unavailable_set)


def serialize_listing_card(
    listing: Listing, wishlisted_ids: set[int] | None = None
) -> ListingCardOut:
    reviews = listing.reviews or []
    review_count = len(reviews)
    avg_rating = (
        round(sum(r.rating for r in reviews) / review_count, 2) if review_count > 0 else None
    )
    is_guest_favourite = bool(avg_rating is not None and avg_rating >= 4.8 and review_count >= 2)
    sorted_images = sorted(listing.images or [], key=lambda img: img.display_order)

    return ListingCardOut(
        id=listing.id,
        host_id=listing.host_id,
        title=listing.title,
        category=listing.category,
        property_type=listing.property_type,
        city=listing.city,
        state=listing.state,
        country=listing.country,
        latitude=listing.latitude,
        longitude=listing.longitude,
        price_per_night=listing.price_per_night,
        cleaning_fee=listing.cleaning_fee,
        max_guests=listing.max_guests,
        bedrooms=listing.bedrooms,
        beds=listing.beds,
        bathrooms=listing.bathrooms,
        amenities=list(listing.amenities or []),
        is_active=listing.is_active,
        images=[ListingImageOut.model_validate(img) for img in sorted_images],
        host=UserSummary.model_validate(listing.host),
        average_rating=avg_rating,
        review_count=review_count,
        is_guest_favourite=is_guest_favourite,
        is_wishlisted=bool(wishlisted_ids and listing.id in wishlisted_ids),
    )


def serialize_listing_detail(
    listing: Listing, wishlisted_ids: set[int] | None = None
) -> ListingDetailOut:
    card = serialize_listing_card(listing, wishlisted_ids)
    breakdown = compute_rating_breakdown(listing.reviews or [])
    booked_ranges, unavailable_dates = get_confirmed_booked_ranges(listing.bookings or [])

    return ListingDetailOut(
        **card.model_dump(),
        description=listing.description,
        address=listing.address,
        created_at=listing.created_at,
        updated_at=listing.updated_at,
        rating_breakdown=breakdown,
        booked_ranges=booked_ranges,
        unavailable_dates=unavailable_dates,
    )


def serialize_booking(booking: Booking) -> BookingOut:
    listing = booking.listing
    sorted_images = sorted(listing.images or [], key=lambda img: img.display_order)
    cover_url = next((img.url for img in sorted_images if img.is_cover), None)
    if cover_url is None and sorted_images:
        cover_url = sorted_images[0].url

    return BookingOut(
        id=booking.id,
        listing_id=booking.listing_id,
        guest_id=booking.guest_id,
        check_in=booking.check_in,
        check_out=booking.check_out,
        guests_count=booking.guests_count,
        nightly_rate=booking.nightly_rate,
        nights=booking.nights,
        cleaning_fee=booking.cleaning_fee,
        service_fee=booking.service_fee,
        total_price=booking.total_price,
        status=booking.status,
        payment_method=booking.payment_method,
        created_at=booking.created_at,
        listing=BookingListingSummary(
            id=listing.id,
            title=listing.title,
            city=listing.city,
            state=listing.state,
            country=listing.country,
            property_type=listing.property_type,
            cover_image=cover_url,
            host_name=listing.host.name if listing.host else "Host",
        ),
        guest=UserSummary.model_validate(booking.guest),
    )


def serialize_review(review: Review) -> ReviewOut:
    return ReviewOut(
        id=review.id,
        listing_id=review.listing_id,
        user_id=review.user_id,
        rating=review.rating,
        cleanliness=review.cleanliness,
        accuracy=review.accuracy,
        checkin=review.checkin,
        communication=review.communication,
        location=review.location,
        value=review.value,
        comment=review.comment,
        created_at=review.created_at,
        author=UserSummary.model_validate(review.author),
    )
