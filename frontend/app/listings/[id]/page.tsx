"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { format, parseISO } from "date-fns";
import { DateRange, DayPicker, Matcher } from "react-day-picker";
import {
  ArrowLeft,
  Award,
  Briefcase,
  Car,
  Coffee,
  Flame,
  Flower2,
  Heart,
  MessageSquare,
  Mountain,
  PawPrint,
  Share2,
  Snowflake,
  Sparkles,
  Star,
  Thermometer,
  Umbrella,
  Utensils,
  WashingMachine,
  Waves,
  Wifi,
} from "lucide-react";
import { toast } from "sonner";
import { BookingWidget } from "@/components/BookingWidget";
import { CheckoutModal } from "@/components/CheckoutModal";
import { ListingGallery } from "@/components/ListingGallery";
import { ListingMap } from "@/components/ListingMap";
import { ReviewsSection } from "@/components/ReviewsSection";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { ListingDetail, ListingReviewsResponse } from "@/types";

function getAmenityIcon(amenity: string) {
  const key = amenity.toLowerCase();
  if (key.includes("wifi")) return Wifi;
  if (key.includes("pool")) return Waves;
  if (key.includes("air") || key.includes("ac")) return Snowflake;
  if (key.includes("kitchen")) return Utensils;
  if (key.includes("parking")) return Car;
  if (key.includes("workspace")) return Briefcase;
  if (key.includes("breakfast")) return Coffee;
  if (key.includes("fireplace")) return Flame;
  if (key.includes("mountain")) return Mountain;
  if (key.includes("beach")) return Umbrella;
  if (key.includes("lake")) return Waves;
  if (key.includes("washer")) return WashingMachine;
  if (key.includes("pet")) return PawPrint;
  if (key.includes("garden")) return Flower2;
  if (key.includes("heat")) return Thermometer;
  return Sparkles;
}

export default function ListingDetailPage() {
  const params = useParams<{ id: string }>();
  const listingId = params?.id;

  const { user, wishlistIds, toggleWishlist, openComingSoon } = useAuth();

  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [reviewsData, setReviewsData] = useState<ListingReviewsResponse | null>(null);
  const [unavailableDates, setUnavailableDates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [guestsCount, setGuestsCount] = useState(1);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const refreshAvailability = useCallback(async () => {
    if (!listingId) return;
    try {
      const availRes = await api.bookings.availability(listingId);
      setUnavailableDates(availRes.unavailable_dates);
    } catch {
      // ignore transient errors
    }
  }, [listingId]);

  const refreshReviews = useCallback(async () => {
    if (!listingId) return;
    try {
      const [detailRes, reviewsRes] = await Promise.all([
        api.listings.getById(listingId),
        api.reviews.forListing(listingId),
      ]);
      setListing(detailRes);
      setReviewsData(reviewsRes);
    } catch {
      // ignore
    }
  }, [listingId]);

  useEffect(() => {
    if (!listingId) return;
    let cancelled = false;
    Promise.all([
      api.listings.getById(listingId),
      api.reviews.forListing(listingId),
      api.bookings.availability(listingId),
    ])
      .then(([detailRes, reviewsRes, availRes]) => {
        if (cancelled) return;
        setListing(detailRes);
        setReviewsData(reviewsRes);
        setUnavailableDates(availRes.unavailable_dates);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load property details."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [listingId]);

  const disabledMatchers: Matcher[] = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const bookedDateObjects = unavailableDates.map((iso) => parseISO(iso));
    return [{ before: today }, ...bookedDateObjects];
  }, [unavailableDates]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    } catch {
      toast.success("Share link ready!");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-10">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-2/3 rounded bg-[#EBEBEB]" />
          <div className="h-[420px] w-full rounded-2xl bg-[#EBEBEB]" />
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <div className="h-6 w-1/2 rounded bg-[#EBEBEB]" />
              <div className="h-24 w-full rounded bg-[#EBEBEB]" />
            </div>
            <div className="h-80 rounded-2xl bg-[#EBEBEB]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="mx-auto max-w-[900px] px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#222222]">
          Listing unavailable
        </h1>
        <p className="mt-2 text-sm text-[#717171]">
          {error || "This property could not be found."}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#222222] px-5 py-3 text-sm font-semibold text-white hover:bg-black"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>
      </div>
    );
  }

  const isWishlisted = user ? wishlistIds.has(listing.id) : false;
  const breakdown = reviewsData?.breakdown || listing.rating_breakdown;
  const reviews = reviewsData?.reviews || [];
  const longDescription = listing.description.length > 320;
  const displayedDescription =
    longDescription && !showFullDesc
      ? `${listing.description.slice(0, 320)}...`
      : listing.description;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6 pb-20 sm:px-6 lg:px-10">
      {/* Breadcrumb */}
      <Link
        href="/"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#717171] hover:text-[#222222]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to stays
      </Link>

      {/* Header: Title + Share & Save */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-bold tracking-tight text-[#222222] sm:text-[28px]">
          {listing.title}
        </h1>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-[#222222] underline transition hover:bg-[#F7F7F7]"
          >
            <Share2 className="h-4 w-4" />
            Share
          </button>
          <button
            type="button"
            onClick={() => toggleWishlist(listing.id)}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-[#222222] underline transition hover:bg-[#F7F7F7]"
          >
            <Heart
              className={`h-4 w-4 ${
                isWishlisted
                  ? "fill-[#FF385C] text-[#FF385C]"
                  : "text-[#222222]"
              }`}
            />
            {isWishlisted ? "Saved" : "Save"}
          </button>
        </div>
      </div>

      {/* 5-Photo Mosaic Gallery */}
      <ListingGallery title={listing.title} images={listing.images} />

      {/* 2-Column Content Layout */}
      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-3">
        {/* Left Column */}
        <div className="space-y-8 lg:col-span-2">
          {/* Property Summary */}
          <div className="border-b border-[#EBEBEB] pb-6">
            <h2 className="text-xl font-bold text-[#222222] sm:text-2xl">
              {listing.property_type} in {listing.city}, {listing.state}
            </h2>
            <p className="mt-1 text-base text-[#222222]">
              {listing.max_guests} guests · {listing.bedrooms}{" "}
              {listing.bedrooms === 1 ? "bedroom" : "bedrooms"} · {listing.beds}{" "}
              {listing.beds === 1 ? "bed" : "beds"} · {listing.bathrooms}{" "}
              {listing.bathrooms === 1 ? "bath" : "baths"}
            </p>
            <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#222222]">
              <Star className="h-4 w-4 fill-[#222222]" />
              <span>
                {breakdown.count > 0
                  ? `${breakdown.overall.toFixed(2)} · ${breakdown.count} ${
                      breakdown.count === 1 ? "review" : "reviews"
                    }`
                  : "New listing"}
              </span>
              {listing.is_guest_favourite && (
                <>
                  <span>·</span>
                  <span className="rounded-full bg-[#F7F7F7] px-2.5 py-0.5 text-xs font-semibold">
                    Guest favourite
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Host Card */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#EBEBEB] pb-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              {listing.host.avatar_url ? (
                <img
                  src={listing.host.avatar_url}
                  alt={listing.host.name}
                  className="h-14 w-14 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#222222] text-lg font-bold text-white">
                  {listing.host.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-[#222222]">
                    Hosted by {listing.host.name}
                  </h3>
                  {listing.host.is_superhost && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF0F3] px-2.5 py-0.5 text-xs font-semibold text-[#FF385C]">
                      <Award className="h-3.5 w-3.5" />
                      Superhost
                    </span>
                  )}
                </div>
                {listing.host.bio && (
                  <p className="mt-1 text-sm text-[#717171]">
                    {listing.host.bio}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => openComingSoon("messages")}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#222222] px-4 py-2.5 text-sm font-semibold text-[#222222] transition hover:bg-[#F7F7F7]"
            >
              <MessageSquare className="h-4 w-4" />
              Contact Host
            </button>
          </div>

          {/* Description */}
          <div className="border-b border-[#EBEBEB] pb-6">
            <h3 className="mb-3 text-xl font-bold text-[#222222]">
              About this place
            </h3>
            <p className="whitespace-pre-line text-[15px] leading-relaxed text-[#222222]">
              {displayedDescription}
            </p>
            {longDescription && (
              <button
                type="button"
                onClick={() => setShowFullDesc((prev) => !prev)}
                className="mt-3 text-sm font-semibold text-[#222222] underline"
              >
                {showFullDesc ? "Show less" : "Show more"}
              </button>
            )}
          </div>

          {/* Amenities */}
          <div className="border-b border-[#EBEBEB] pb-6">
            <h3 className="mb-4 text-xl font-bold text-[#222222]">
              What this place offers
            </h3>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {listing.amenities.map((amenity) => {
                const Icon = getAmenityIcon(amenity);
                return (
                  <div
                    key={amenity}
                    className="flex items-center gap-3.5 text-[15px] text-[#222222]"
                  >
                    <Icon className="h-5 w-5 shrink-0 text-[#222222]" />
                    <span>{amenity}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Embedded Availability Calendar */}
          <div id="availability-calendar" className="border-b border-[#EBEBEB] pb-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="text-xl font-bold text-[#222222]">
                  {dateRange?.from && dateRange?.to
                    ? `${format(dateRange.from, "d MMM")} – ${format(
                        dateRange.to,
                        "d MMM yyyy"
                      )}`
                    : `Select check-in date in ${listing.city}`}
                </h3>
                <p className="mt-1 text-sm text-[#717171]">
                  {unavailableDates.length > 0
                    ? "Crossed-out dates are already reserved. Add your travel dates for exact pricing."
                    : "All upcoming dates are currently open."}
                </p>
              </div>
              {dateRange?.from && (
                <button
                  type="button"
                  onClick={() => setDateRange(undefined)}
                  className="text-sm font-semibold text-[#222222] underline"
                >
                  Clear dates
                </button>
              )}
            </div>

            <div className="mt-5 overflow-x-auto rounded-2xl border border-[#EBEBEB] p-4">
              <div className="flex justify-center">
                <DayPicker
                  mode="range"
                  selected={dateRange}
                  onSelect={setDateRange}
                  excludeDisabled
                  disabled={disabledMatchers}
                  numberOfMonths={2}
                />
              </div>
            </div>
          </div>

          {/* Location Map */}
          <div>
            <h3 className="mb-2 text-xl font-bold text-[#222222]">
              Where you&apos;ll be
            </h3>
            <p className="mb-4 text-sm text-[#717171]">
              {listing.address} · {listing.city}, {listing.state},{" "}
              {listing.country}
            </p>
            <ListingMap
              latitude={listing.latitude}
              longitude={listing.longitude}
              city={listing.city}
              state={listing.state}
              country={listing.country}
            />
          </div>
        </div>

        {/* Right Column: Sticky Booking Card */}
        <div className="lg:col-span-1">
          <BookingWidget
            listing={listing}
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
            disabledMatchers={disabledMatchers}
            guestsCount={guestsCount}
            onGuestsChange={setGuestsCount}
            onOpenCheckout={() => setCheckoutOpen(true)}
          />
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-12">
        <ReviewsSection
          listingId={listing.id}
          breakdown={breakdown}
          reviews={reviews}
          onReviewAdded={refreshReviews}
        />
      </div>

      {/* Checkout Modal */}
      {dateRange?.from && dateRange?.to && (
        <CheckoutModal
          isOpen={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          listing={listing}
          checkIn={dateRange.from}
          checkOut={dateRange.to}
          guestsCount={guestsCount}
          onBookingConfirmed={async () => {
            setDateRange(undefined);
            await refreshAvailability();
          }}
          onConflictRefresh={refreshAvailability}
        />
      )}
    </div>
  );
}
