import {
  AvailabilityResponse,
  Booking,
  HostDashboardResponse,
  ListingCard,
  ListingDetail,
  ListingFilters,
  ListingReviewsResponse,
  PaginatedListings,
  Review,
  TokenResponse,
  User,
  WishlistItem,
  WishlistToggleResponse,
} from "@/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

const TOKEN_STORAGE_KEY = "airbnb_india_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type") && options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  let data: unknown = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json().catch(() => null);
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    if (data && typeof data === "object" && "detail" in data) {
      const detail = (data as { detail: unknown }).detail;
      if (typeof detail === "string") {
        message = detail;
      } else if (Array.isArray(detail) && detail.length > 0) {
        const first = detail[0];
        if (first && typeof first === "object" && "msg" in first) {
          message = String((first as { msg: string }).msg);
        }
      }
    }
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export const api = {
  auth: {
    register: (payload: {
      name: string;
      email: string;
      password: string;
      role?: "guest" | "host";
      bio?: string;
    }) =>
      request<TokenResponse>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    login: (payload: { email: string; password: string }) =>
      request<TokenResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    demoSwitch: (role: "guest" | "host", userId?: number) =>
      request<TokenResponse>("/api/auth/demo-switch", {
        method: "POST",
        body: JSON.stringify({ role, user_id: userId }),
      }),

    becomeHost: () =>
      request<TokenResponse>("/api/auth/become-host", {
        method: "POST",
      }),

    becomeGuest: () =>
      request<TokenResponse>("/api/auth/become-guest", {
        method: "POST",
      }),

    me: () => request<User>("/api/auth/me"),

    demoUsers: () => request<User[]>("/api/auth/demo-users"),
  },

  listings: {
    list: (filters: Partial<ListingFilters> = {}) => {
      const params = new URLSearchParams();
      if (filters.search?.trim()) params.set("search", filters.search.trim());
      if (filters.category && filters.category !== "All") {
        params.set("category", filters.category);
      }
      if (filters.checkIn && filters.checkOut) {
        params.set("check_in", filters.checkIn);
        params.set("check_out", filters.checkOut);
      }
      if (filters.guests && filters.guests > 1) {
        params.set("guests", String(filters.guests));
      }
      if (filters.minPrice !== undefined && filters.minPrice > 0) {
        params.set("min_price", String(filters.minPrice));
      }
      if (filters.maxPrice !== undefined && filters.maxPrice > 0) {
        params.set("max_price", String(filters.maxPrice));
      }
      if (filters.propertyTypes && filters.propertyTypes.length > 0) {
        params.set("property_type", filters.propertyTypes.join(","));
      }
      if (filters.minBedrooms && filters.minBedrooms > 0) {
        params.set("min_bedrooms", String(filters.minBedrooms));
      }
      if (filters.minBeds && filters.minBeds > 0) {
        params.set("min_beds", String(filters.minBeds));
      }
      if (filters.minBathrooms && filters.minBathrooms > 0) {
        params.set("min_bathrooms", String(filters.minBathrooms));
      }
      if (filters.amenities && filters.amenities.length > 0) {
        params.set("amenities", filters.amenities.join(","));
      }
      params.set("page", String(filters.page || 1));
      params.set("limit", String(filters.limit || 15));

      return request<PaginatedListings>(`/api/listings?${params.toString()}`);
    },

    getById: (id: number | string) => request<ListingDetail>(`/api/listings/${id}`),

    hostDashboard: () => request<HostDashboardResponse>("/api/listings/host/dashboard"),

    create: (payload: {
      title: string;
      description: string;
      category: string;
      property_type: string;
      city: string;
      state: string;
      country: string;
      address: string;
      latitude: number;
      longitude: number;
      price_per_night: number;
      cleaning_fee: number;
      max_guests: number;
      bedrooms: number;
      beds: number;
      bathrooms: number;
      amenities: string[];
      image_urls: string[];
      is_active?: boolean;
    }) =>
      request<ListingDetail>("/api/listings", {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    update: (id: number, payload: Record<string, unknown>) =>
      request<ListingDetail>(`/api/listings/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      }),

    delete: (id: number) =>
      request<void>(`/api/listings/${id}`, {
        method: "DELETE",
      }),
  },

  bookings: {
    availability: (listingId: number | string) =>
      request<AvailabilityResponse>(`/api/bookings/availability/${listingId}`),

    create: (payload: {
      listing_id: number;
      check_in: string;
      check_out: string;
      guests_count: number;
      payment_method: "upi" | "card" | "netbanking";
    }) =>
      request<Booking>("/api/bookings", {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    myTrips: () => request<Booking[]>("/api/bookings/my-trips"),

    cancel: (bookingId: number) =>
      request<Booking>(`/api/bookings/${bookingId}/cancel`, {
        method: "PATCH",
      }),
  },

  reviews: {
    forListing: (listingId: number | string) =>
      request<ListingReviewsResponse>(`/api/reviews/listing/${listingId}`),

    create: (
      listingId: number | string,
      payload: {
        cleanliness: number;
        accuracy: number;
        checkin: number;
        communication: number;
        location: number;
        value: number;
        comment: string;
      }
    ) =>
      request<Review>(`/api/reviews/listing/${listingId}`, {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  },

  wishlists: {
    list: () => request<WishlistItem[]>("/api/wishlists"),

    toggle: (listingId: number) =>
      request<WishlistToggleResponse>(`/api/wishlists/toggle/${listingId}`, {
        method: "POST",
      }),

    remove: (listingId: number) =>
      request<void>(`/api/wishlists/${listingId}`, {
        method: "DELETE",
      }),
  },
};

export type { ListingCard };
