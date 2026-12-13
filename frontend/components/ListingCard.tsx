"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Heart, Star } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { formatINR } from "@/lib/utils";
import { ListingCard as ListingCardType } from "@/types";

interface ListingCardProps {
  listing: ListingCardType;
}

export function ListingCard({ listing }: ListingCardProps) {
  const { user, wishlistIds, toggleWishlist } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const images =
    listing.images && listing.images.length > 0
      ? listing.images
      : [
          {
            id: 0,
            url: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
            display_order: 0,
            is_cover: true,
          },
        ];

  const isWishlisted = user ? wishlistIds.has(listing.id) : false;

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
    if (nextIdx !== currentIndex && nextIdx >= 0 && nextIdx < images.length) {
      setCurrentIndex(nextIdx);
    }
  };

  const scrollToSlide = (idx: number) => {
    const el = trackRef.current;
    if (!el) {
      setCurrentIndex(idx);
      return;
    }
    el.scrollTo({
      left: idx * el.clientWidth,
      behavior: "smooth",
    });
    setCurrentIndex(idx);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const nextIdx = currentIndex === 0 ? images.length - 1 : currentIndex - 1;
    scrollToSlide(nextIdx);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const nextIdx = currentIndex === images.length - 1 ? 0 : currentIndex + 1;
    scrollToSlide(nextIdx);
  };

  const handleDotClick = (e: React.MouseEvent, idx: number) => {
    e.preventDefault();
    e.stopPropagation();
    scrollToSlide(idx);
  };

  const handleWishlistClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(listing.id);
  };

  const badgeText = listing.is_guest_favourite
    ? "Guest favourite"
    : listing.host?.is_superhost
    ? "Superhost"
    : null;

  const locationLabel =
    listing.country === "India"
      ? `${listing.city}, ${listing.state}`
      : `${listing.city}, ${listing.country}`;

  return (
    <Link href={`/listings/${listing.id}`} className="group block">
      {/* Square Image Carousel (supports native touch-swipe + hover arrows) */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F7F7F7]">
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="no-scrollbar flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain touch-pan-x"
        >
          {images.map((img, idx) => (
            <div
              key={img.id || idx}
              className="h-full w-full shrink-0 snap-center snap-always"
            >
              <img
                src={img.url}
                alt={`${listing.title} photo ${idx + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
              />
            </div>
          ))}
        </div>

        {/* Subtle gradient at bottom for dot readability */}
        {images.length > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/30 to-transparent" />
        )}

        {/* Top-left Badge */}
        {badgeText && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#222222] shadow-sm">
            {badgeText}
          </span>
        )}

        {/* Top-right Wishlist Heart */}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full transition hover:scale-110 active:scale-95"
        >
          <Heart
            className={`h-6 w-6 stroke-[2] transition ${
              isWishlisted
                ? "fill-[#FF385C] text-[#FF385C]"
                : "fill-black/45 text-white"
            }`}
          />
        </button>

        {/* Left / Right Hover Arrows (Desktop) */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous photo"
              className="absolute left-2.5 top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#222222] opacity-0 shadow-md transition hover:scale-105 hover:bg-white group-hover:opacity-100 md:flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next photo"
              className="absolute right-2.5 top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#222222] opacity-0 shadow-md transition hover:scale-105 hover:bg-white group-hover:opacity-100 md:flex"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Dot Indicators */}
        {images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5">
            {images.slice(0, 5).map((img, idx) => (
              <button
                key={img.id || idx}
                type="button"
                aria-label={`View photo ${idx + 1}`}
                onClick={(e) => handleDotClick(e, idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === currentIndex
                    ? "w-2 bg-white"
                    : "w-1.5 bg-white/60 hover:bg-white/90"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Metadata */}
      <div className="mt-3 space-y-0.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-[15px] font-semibold text-[#222222]">
            {locationLabel}
          </h3>
          <div className="flex shrink-0 items-center gap-1 text-[14px] text-[#222222]">
            <Star className="h-3.5 w-3.5 fill-[#222222] text-[#222222]" />
            <span>
              {listing.average_rating !== null
                ? listing.average_rating.toFixed(2)
                : "New"}
            </span>
          </div>
        </div>

        <p className="truncate text-[14px] text-[#717171]">{listing.title}</p>

        <p className="text-[14px] text-[#717171]">
          {listing.max_guests} guests · {listing.bedrooms}{" "}
          {listing.bedrooms === 1 ? "bedroom" : "bedrooms"}
        </p>

        <p className="pt-1 text-[15px] text-[#222222]">
          <span className="font-semibold">
            {formatINR(listing.price_per_night)}
          </span>{" "}
          <span className="font-normal text-[#222222]">night</span>
        </p>
      </div>
    </Link>
  );
}