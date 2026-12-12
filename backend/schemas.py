from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


# ---------------------------------------------------------------------------
# Auth & Users
# ---------------------------------------------------------------------------

class UserSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    avatar_url: str | None = None
    is_superhost: bool = False
    bio: str | None = None
    role: str
    created_at: datetime


class UserOut(UserSummary):
    email: EmailStr


class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    role: Literal["guest", "host"] = "guest"
    bio: str | None = Field(default=None, max_length=1000)


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class DemoSwitchRequest(BaseModel):
    role: Literal["guest", "host"]
    user_id: int | None = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------------------------------------------------------------------------
# Listing Images & Listings
# ---------------------------------------------------------------------------

class ListingImageInput(BaseModel):
    url: str = Field(..., min_length=5, max_length=1000)
    display_order: int = Field(default=0, ge=0)
    is_cover: bool = False


class ListingImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    url: str
    display_order: int
    is_cover: bool


class RatingBreakdownOut(BaseModel):
    overall: float
    count: int
    cleanliness: float
    accuracy: float
    checkin: float
    communication: float
    location: float
    value: float


class ListingBase(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    description: str = Field(..., min_length=10, max_length=5000)
    category: str = Field(..., min_length=2, max_length=50)
    property_type: str = Field(..., min_length=2, max_length=60)
    city: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)
    country: str = Field(default="India", min_length=2, max_length=100)
    address: str = Field(..., min_length=3, max_length=300)
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    price_per_night: int = Field(..., ge=500, le=500000)
    cleaning_fee: int = Field(default=0, ge=0, le=100000)
    max_guests: int = Field(..., ge=1, le=30)
    bedrooms: int = Field(..., ge=0, le=30)
    beds: int = Field(..., ge=1, le=50)
    bathrooms: float = Field(..., ge=0.5, le=30.0)
    amenities: list[str] = Field(default_factory=list)
    is_active: bool = True


class ListingCreate(ListingBase):
    image_urls: list[str] = Field(..., min_length=1, max_length=15)

    @field_validator("image_urls")
    @classmethod
    def validate_image_urls(cls, urls: list[str]) -> list[str]:
        cleaned = [u.strip() for u in urls if u and u.strip()]
        if not cleaned:
            raise ValueError("At least one valid image URL is required.")
        return cleaned


class ListingUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=200)
    description: str | None = Field(default=None, min_length=10, max_length=5000)
    category: str | None = Field(default=None, min_length=2, max_length=50)
    property_type: str | None = Field(default=None, min_length=2, max_length=60)
    city: str | None = Field(default=None, min_length=2, max_length=100)
    state: str | None = Field(default=None, min_length=2, max_length=100)
    country: str | None = Field(default=None, min_length=2, max_length=100)
    address: str | None = Field(default=None, min_length=3, max_length=300)
    latitude: float | None = Field(default=None, ge=-90.0, le=90.0)
    longitude: float | None = Field(default=None, ge=-180.0, le=180.0)
    price_per_night: int | None = Field(default=None, ge=500, le=500000)
    cleaning_fee: int | None = Field(default=None, ge=0, le=100000)
    max_guests: int | None = Field(default=None, ge=1, le=30)
    bedrooms: int | None = Field(default=None, ge=0, le=30)
    beds: int | None = Field(default=None, ge=1, le=50)
    bathrooms: float | None = Field(default=None, ge=0.5, le=30.0)
    amenities: list[str] | None = None
    is_active: bool | None = None
    image_urls: list[str] | None = None


class ListingCardOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    host_id: int
    title: str
    category: str
    property_type: str
    city: str
    state: str
    country: str
    latitude: float
    longitude: float
    price_per_night: int
    cleaning_fee: int
    max_guests: int
    bedrooms: int
    beds: int
    bathrooms: float
    amenities: list[str]
    is_active: bool
    images: list[ListingImageOut]
    host: UserSummary
    average_rating: float | None = None
    review_count: int = 0
    is_guest_favourite: bool = False
    is_wishlisted: bool = False


class BookedDateRange(BaseModel):
    check_in: date
    check_out: date


class ListingDetailOut(ListingCardOut):
    description: str
    address: str
    created_at: datetime
    updated_at: datetime
    rating_breakdown: RatingBreakdownOut
    booked_ranges: list[BookedDateRange] = Field(default_factory=list)
    unavailable_dates: list[str] = Field(default_factory=list)


class PaginatedListingsOut(BaseModel):
    items: list[ListingCardOut]
    total: int
    page: int
    limit: int
    total_pages: int
    has_more: bool


# ---------------------------------------------------------------------------
# Bookings
# ---------------------------------------------------------------------------

class BookingCreate(BaseModel):
    listing_id: int
    check_in: date
    check_out: date
    guests_count: int = Field(..., ge=1)
    payment_method: Literal["upi", "card", "netbanking"] = "upi"

    @field_validator("check_out")
    @classmethod
    def check_out_after_check_in(cls, check_out: date, info):
        check_in = info.data.get("check_in")
        if check_in and check_out <= check_in:
            raise ValueError("Check-out date must be after check-in date.")
        return check_out


class BookingListingSummary(BaseModel):
    id: int
    title: str
    city: str
    state: str
    country: str
    property_type: str
    cover_image: str | None = None
    host_name: str


class BookingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    listing_id: int
    guest_id: int
    check_in: date
    check_out: date
    guests_count: int
    nightly_rate: int
    nights: int
    cleaning_fee: int
    service_fee: int
    total_price: int
    status: str
    payment_method: str
    created_at: datetime
    listing: BookingListingSummary
    guest: UserSummary


class AvailabilityOut(BaseModel):
    listing_id: int
    booked_ranges: list[BookedDateRange]
    unavailable_dates: list[str]


# ---------------------------------------------------------------------------
# Reviews
# ---------------------------------------------------------------------------

class ReviewCreate(BaseModel):
    cleanliness: int = Field(..., ge=1, le=5)
    accuracy: int = Field(..., ge=1, le=5)
    checkin: int = Field(..., ge=1, le=5)
    communication: int = Field(..., ge=1, le=5)
    location: int = Field(..., ge=1, le=5)
    value: int = Field(..., ge=1, le=5)
    comment: str = Field(..., min_length=5, max_length=2000)


class ReviewOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    listing_id: int
    user_id: int
    rating: float
    cleanliness: int
    accuracy: int
    checkin: int
    communication: int
    location: int
    value: int
    comment: str
    created_at: datetime
    author: UserSummary


class ListingReviewsOut(BaseModel):
    listing_id: int
    breakdown: RatingBreakdownOut
    reviews: list[ReviewOut]


# ---------------------------------------------------------------------------
# Wishlists
# ---------------------------------------------------------------------------

class WishlistToggleOut(BaseModel):
    listing_id: int
    is_wishlisted: bool


class WishlistItemOut(BaseModel):
    id: int
    listing_id: int
    created_at: datetime
    listing: ListingCardOut


# ---------------------------------------------------------------------------
# Host Dashboard
# ---------------------------------------------------------------------------

class HostDashboardOut(BaseModel):
    total_listings: int
    active_listings: int
    total_bookings: int
    confirmed_bookings: int
    total_revenue: int
    listings: list[ListingCardOut]
    incoming_bookings: list[BookingOut]
