"use client";



import React, { useRef } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Heart, Star } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { formatINR } from "@/lib/utils";
import { ListingCard } from "@/types";

interface CuratedCarouselSectionProps {
  title: string;
  subtitle?: string;
  listings: ListingCard[];
  onTitleClick?: () => void;
}

export function CuratedCarouselSection({
  title,
  subtitle,
  listings,
  onTitleClick,
}: CuratedCarouselSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { user, wishlistIds, toggleWishlist } = useAuth();

  if (listings.length === 0) return null;

  const scrollRow = (delta: number) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <section className="space-y-3.5">
      {/* Header Row */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onTitleClick}
            className="group inline-flex items-center gap-2 text-left"
          >
            <h2 className="text-[20px] font-bold tracking-tight text-[#222222] sm:text-[22px]">
              {title}
            </h2>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F2F2F2] text-[#222222] transition group-hover:bg-[#E5E5E5]">
              <ArrowRight className="h-4 w-4" />
            </span>
          </button>
          {subtitle && (
            <p className="mt-0.5 text-sm text-[#717171]">{subtitle}</p>
          )}
        </div>

        {/* Carousel Prev / Next */}
        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollRow(-520)}
            aria-label={`Scroll ${title} left`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DDDDDD] bg-white text-[#222222] transition hover:border-[#222222] hover:shadow-sm"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollRow(520)}
            aria-label={`Scroll ${title} right`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DDDDDD] bg-white text-[#222222] transition hover:border-[#222222] hover:shadow-sm"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Compact Cards (matches airbnb.co.in) */}
      <div
        ref={scrollRef}
        className="no-scrollbar flex gap-4 overflow-x-auto pb-1 scroll-smooth"
      >
        {listings.map((item) => {
          const cover =
            item.images?.[0]?.url ||
            "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80";
          const isWishlisted = user ? wishlistIds.has(item.id) : false;
          const twoNightPrice = item.price_per_night * 2;
          const shortType = item.property_type.replace("Entire ", "");

          return (
            <Link
              key={item.id}
              href={`/listings/${item.id}`}
              className="group w-[172px] shrink-0 sm:w-[208px]"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#F7F7F7]">
                <img
                  src={cover}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                {(item.is_guest_favourite || item.host?.is_superhost) && (
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#222222] shadow-sm">
                    {item.is_guest_favourite ? "Guest favourite" : "Superhost"}
                  </span>
                )}
                <button
                  type="button"
                  onClick={async (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    await toggleWishlist(item.id);
                  }}
                  aria-label="Toggle wishlist"
                  className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full transition hover:scale-110"
                >
                  <Heart
                    className={`h-5 w-5 stroke-[2] ${
                      isWishlisted
                        ? "fill-[#FF385C] text-[#FF385C]"
                        : "fill-black/45 text-white"
                    }`}
                  />
                </button>
              </div>

              <div className="mt-2.5 space-y-0.5">
                <h3 className="truncate text-[14px] font-semibold text-[#222222] capitalize">
                  {shortType} in {item.city}
                </h3>
                <p className="flex items-center gap-1 truncate text-[12px] text-[#717171]">
                  <span>{formatINR(twoNightPrice)} for 2 nights</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5 font-medium text-[#717171]">
                    <Star className="h-3 w-3 fill-[#717171] text-[#717171]" />
                    {item.average_rating !== null
                      ? item.average_rating.toFixed(2)
                      : "New"}
                  </span>
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}