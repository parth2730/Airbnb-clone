"use client";

import React from "react";
import { Award, Home, Waves } from "lucide-react";

interface PromoDiscoveryStripProps {
  onBrowseAll: () => void;
  onBrowseFavourites: () => void;
  onBrowsePoolHomes: () => void;
}

export function PromoDiscoveryStrip({
  onBrowseAll,
  onBrowseFavourites,
  onBrowsePoolHomes,
}: PromoDiscoveryStripProps) {
  return (
    <section className="grid grid-cols-1 gap-3.5 md:grid-cols-3 md:gap-4">
      {/* Card 1 */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#EBEBEB] bg-white px-4 py-3.5 shadow-[0_4px_18px_rgba(0,0,0,0.06)] transition hover:shadow-[0_6px_22px_rgba(0,0,0,0.09)] sm:gap-4 sm:px-5 sm:py-4">
        <div className="flex min-w-0 items-center gap-3 sm:gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFF1F2] to-[#FFE4E6] text-[#FF385C] sm:h-12 sm:w-12 sm:rounded-2xl">
            <Home className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold leading-snug text-[#222222] sm:text-[15px]">
              Get 10% off your next stay
            </h3>
            <p className="text-xs text-[#717171]">
              Curated getaways across India
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onBrowseAll}
          className="shrink-0 rounded-full bg-[#F2F2F2] px-3.5 py-2 text-xs font-semibold text-[#222222] transition hover:bg-[#E5E5E5] sm:px-4"
        >
          Browse homes
        </button>
      </div>

      {/* Card 2 */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#EBEBEB] bg-white px-4 py-3.5 shadow-[0_4px_18px_rgba(0,0,0,0.06)] transition hover:shadow-[0_6px_22px_rgba(0,0,0,0.09)] sm:gap-4 sm:px-5 sm:py-4">
        <div className="flex min-w-0 items-center gap-3 sm:gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FEF9C3] to-[#FDE68A] text-[#B45309] sm:h-12 sm:w-12 sm:rounded-2xl">
            <Award className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold leading-snug text-[#222222] sm:text-[15px]">
              Discover Guest favourites
            </h3>
            <p className="text-xs text-[#717171]">
              The most loved homes on Airbnb, near you
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onBrowseFavourites}
          className="shrink-0 rounded-full bg-[#F2F2F2] px-3.5 py-2 text-xs font-semibold text-[#222222] transition hover:bg-[#E5E5E5] sm:px-4"
        >
          Browse homes
        </button>
      </div>

      {/* Card 3 */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#EBEBEB] bg-white px-4 py-3.5 shadow-[0_4px_18px_rgba(0,0,0,0.06)] transition hover:shadow-[0_6px_22px_rgba(0,0,0,0.09)] sm:gap-4 sm:px-5 sm:py-4">
        <div className="flex min-w-0 items-center gap-3 sm:gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#E0F2FE] to-[#BAE6FD] text-[#0284C7] sm:h-12 sm:w-12 sm:rounded-2xl">
            <Waves className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold leading-snug text-[#222222] sm:text-[15px]">
              Discover homes with a pool
            </h3>
            <p className="text-xs text-[#717171]">
              Private villas & infinity pools
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onBrowsePoolHomes}
          className="shrink-0 rounded-full bg-[#F2F2F2] px-3.5 py-2 text-xs font-semibold text-[#222222] transition hover:bg-[#E5E5E5] sm:px-4"
        >
          Browse homes
        </button>
      </div>
    </section>
  );
}
