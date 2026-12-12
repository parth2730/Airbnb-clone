export type UserRole = "guest" | "host";

export interface UserSummary {
  id: number;
  name: string;
  avatar_url: string | null;
  is_superhost: boolean;
  bio: string | null;
  role: UserRole;
  created_at: string;
}

export interface User extends UserSummary {
  email: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface ListingImage {
  id: number;
  url: string;
  display_order: number;
  is_cover: boolean;
}

export interface RatingBreakdown {
  overall: number;
  count: number;
  cleanliness: number;
  accuracy: number;
  checkin: number;
  communication: number;
  location: number;
  value: number;
}

export interface BookedDateRange {
  check_in: string;
  check_out: string;
}

export interface ListingCard {
  id: number;
  host_id: number;
  title: string;
  category: string;
  property_type: string;
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  price_per_night: number;
  cleaning_fee: number;
  max_guests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  amenities: string[];
  is_active: boolean;
  images: ListingImage[];
  host: UserSummary;
  average_rating: number | null;
  review_count: number;
  is_guest_favourite: boolean;
  is_wishlisted: boolean;
}

export interface ListingDetail extends ListingCard {
  description: string;
  address: string;
  created_at: string;
  updated_at: string;
  rating_breakdown: RatingBreakdown;
  booked_ranges: BookedDateRange[];
  unavailable_dates: string[];
}

export interface PaginatedListings {
  items: ListingCard[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
  has_more: boolean;
}

export interface BookingListingSummary {
  id: number;
  title: string;
  city: string;
  state: string;
  country: string;
  property_type: string;
  cover_image: string | null;
  host_name: string;
}

export interface Booking {
  id: number;
  listing_id: number;
  guest_id: number;
  check_in: string;
  check_out: string;
  guests_count: number;
  nightly_rate: number;
  nights: number;
  cleaning_fee: number;
  service_fee: number;
  total_price: number;
  status: "confirmed" | "cancelled";
  payment_method: string;
  created_at: string;
  listing: BookingListingSummary;
  guest: UserSummary;
}

export interface AvailabilityResponse {
  listing_id: number;
  booked_ranges: BookedDateRange[];
  unavailable_dates: string[];
}

export interface Review {
  id: number;
  listing_id: number;
  user_id: number;
  rating: number;
  cleanliness: number;
  accuracy: number;
  checkin: number;
  communication: number;
  location: number;
  value: number;
  comment: string;
  created_at: string;
  author: UserSummary;
}

export interface ListingReviewsResponse {
  listing_id: number;
  breakdown: RatingBreakdown;
  reviews: Review[];
}

export interface WishlistToggleResponse {
  listing_id: number;
  is_wishlisted: boolean;
}

export interface WishlistItem {
  id: number;
  listing_id: number;
  created_at: string;
  listing: ListingCard;
}

export interface HostDashboardResponse {
  total_listings: number;
  active_listings: number;
  total_bookings: number;
  confirmed_bookings: number;
  total_revenue: number;
  listings: ListingCard[];
  incoming_bookings: Booking[];
}

export interface ListingFilters {
  search: string;
  category: string;
  checkIn?: string;
  checkOut?: string;
  guests: number;
  minPrice?: number;
  maxPrice?: number;
  propertyTypes: string[];
  minBedrooms: number;
  minBeds: number;
  minBathrooms: number;
  amenities: string[];
  page: number;
  limit: number;
}
