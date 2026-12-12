"use client";

import React, { useState } from "react";
import { differenceInCalendarDays, format } from "date-fns";
import { DateRange, DayPicker, Matcher } from "react-day-picker";
import { ChevronDown, Minus, Plus, Star } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { formatINR } from "@/lib/utils";
import { ListingDetail } from "@/types";

interface BookingWidgetProps {
  listing: ListingDetail;
  dateRange: DateRange | undefined;
  onDateRangeChange: (range: DateRange | undefined) => void;
  disabledMatchers: Matcher[];
  guestsCount: number;
  onGuestsChange: (count: number) => void;
  onOpenCheckout: () => void;
}

export function BookingWidget({
  listing,
  dateRange,
  onDateRangeChange,
  disabledMatchers,
  guestsCount,
  onGuestsChange,
  onOpenCheckout,
}: BookingWidgetProps) {
  const { user, openAuthModal } = useAuth();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [guestsOpen, setGuestsOpen] = useState(false);

  const nights =
    dateRange?.from && dateRange?.to
      ? Math.max(0, differenceInCalendarDays(dateRange.to, dateRange.from))
      : 0;

  const subtotal = listing.price_per_night * nights;
  const serviceFee = Math.round(subtotal * 0.12);
  const total = subtotal + listing.cleaning_fee + serviceFee;

  const handleReserveClick = () => {
    if (!user) {
      openAuthModal("login");
      toast.info("Log in or use a Demo Account to reserve this stay");
      return;
    }
    if (!dateRange?.from || !dateRange?.to || nights <= 0) {
      setCalendarOpen(true);
      const calEl = document.getElementById("availability-calendar");
      calEl?.scrollIntoView({ behavior: "smooth", block: "center" });
      toast.info("Please select check-in and check-out dates");
      return;
    }
    setCalendarOpen(false);
    setGuestsOpen(false);
    onOpenCheckout();
  };

  return (
    <div className="lg:sticky lg:top-28">
      <div className="rounded-2xl border border-[#DDDDDD] bg-white p-6 shadow-[0_6px_24px_rgba(0,0,0,0.1)]">
        {/* Top Row: Price + Rating */}
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <span className="text-2xl font-bold text-[#222222]">
              {formatINR(listing.price_per_night)}
            </span>{" "}
            <span className="text-base text-[#222222]">night</span>
          </div>
          <a
            href="#reviews"
            className="flex items-center gap-1 text-sm text-[#222222] hover:underline"
          >
            <Star className="h-3.5 w-3.5 fill-[#222222] text-[#222222]" />
            <span className="font-semibold">
              {listing.average_rating !== null
                ? listing.average_rating.toFixed(2)
                : "New"}
            </span>
            {listing.review_count > 0 && (
              <>
                <span className="text-[#717171]">·</span>
                <span className="font-medium text-[#717171]">
                  {listing.review_count}{" "}
                  {listing.review_count === 1 ? "review" : "reviews"}
                </span>
              </>
            )}
          </a>
        </div>

        {/* Date + Guest Selector Box */}
        <div className="relative mt-5 rounded-xl border border-[#B0B0B0]">
          <div className="grid grid-cols-2 border-b border-[#B0B0B0]">
            <button
              type="button"
              onClick={() => {
                setCalendarOpen((prev) => !prev);
                setGuestsOpen(false);
              }}
              className="border-r border-[#B0B0B0] px-3.5 py-2.5 text-left transition hover:bg-[#F7F7F7] rounded-tl-xl"
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#222222]">
                Check-in
              </div>
              <div className="mt-0.5 text-sm text-[#222222]">
                {dateRange?.from ? (
                  <span className="font-medium">
                    {format(dateRange.from, "d MMM yyyy")}
                  </span>
                ) : (
                  <span className="text-[#717171]">Add date</span>
                )}
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                setCalendarOpen((prev) => !prev);
                setGuestsOpen(false);
              }}
              className="px-3.5 py-2.5 text-left transition hover:bg-[#F7F7F7] rounded-tr-xl"
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#222222]">
                Check-out
              </div>
              <div className="mt-0.5 text-sm text-[#222222]">
                {dateRange?.to ? (
                  <span className="font-medium">
                    {format(dateRange.to, "d MMM yyyy")}
                  </span>
                ) : (
                  <span className="text-[#717171]">Add date</span>
                )}
              </div>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setGuestsOpen((prev) => !prev);
              setCalendarOpen(false);
            }}
            className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition hover:bg-[#F7F7F7] rounded-b-xl"
          >
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#222222]">
                Guests
              </div>
              <div className="mt-0.5 text-sm font-medium text-[#222222]">
                {guestsCount} {guestsCount === 1 ? "guest" : "guests"}
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 text-[#222222] transition ${
                guestsOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Inline Calendar Popover */}
          {calendarOpen && (
            <div className="absolute right-0 top-full z-30 mt-2 w-[320px] sm:w-auto rounded-2xl border border-[#DDDDDD] bg-white p-4 shadow-2xl">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#717171]">
                  Select dates (unavailable dates disabled)
                </span>
                {dateRange?.from && (
                  <button
                    type="button"
                    onClick={() => onDateRangeChange(undefined)}
                    className="text-xs font-semibold text-[#222222] underline"
                  >
                    Clear
                  </button>
                )}
              </div>
              <DayPicker
                mode="range"
                selected={dateRange}
                onSelect={(next) => {
                  onDateRangeChange(next);
                  if (next?.from && next?.to && next.to > next.from) {
                    setCalendarOpen(false);
                  }
                }}
                excludeDisabled
                disabled={disabledMatchers}
                numberOfMonths={1}
              />
            </div>
          )}

          {/* Guests Popover */}
          {guestsOpen && (
            <div className="absolute inset-x-0 top-full z-30 mt-2 rounded-2xl border border-[#DDDDDD] bg-white p-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-[#222222]">
                    Guests
                  </div>
                  <div className="text-xs text-[#717171]">
                    Max {listing.max_guests} guests allowed
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onGuestsChange(Math.max(1, guestsCount - 1))}
                    disabled={guestsCount <= 1}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#B0B0B0] text-[#222222] hover:border-[#222222] disabled:opacity-30"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-5 text-center text-sm font-semibold text-[#222222]">
                    {guestsCount}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onGuestsChange(
                        Math.min(listing.max_guests, guestsCount + 1)
                      )
                    }
                    disabled={guestsCount >= listing.max_guests}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#B0B0B0] text-[#222222] hover:border-[#222222] disabled:opacity-30"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setGuestsOpen(false)}
                  className="text-xs font-semibold text-[#222222] underline"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Reserve CTA */}
        <button
          type="button"
          onClick={handleReserveClick}
          className="mt-4 w-full rounded-xl bg-gradient-to-r from-[#FF385C] to-[#E31C5F] py-3.5 text-base font-semibold text-white shadow-sm transition hover:brightness-95 active:scale-[0.99]"
        >
          {nights > 0 ? "Reserve" : "Check availability"}
        </button>

        <p className="mt-2.5 text-center text-xs text-[#717171]">
          You won&apos;t be charged yet
        </p>

        {/* Live Price Breakdown */}
        {nights > 0 && (
          <div className="mt-5 space-y-3 border-t border-[#EBEBEB] pt-4 text-sm text-[#222222]">
            <div className="flex items-center justify-between">
              <span className="underline">
                {formatINR(listing.price_per_night)} × {nights}{" "}
                {nights === 1 ? "night" : "nights"}
              </span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="underline">Cleaning fee</span>
              <span>{formatINR(listing.cleaning_fee)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="underline">Airbnb service fee (12%)</span>
              <span>{formatINR(serviceFee)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-[#EBEBEB] pt-3 text-base font-bold text-[#222222]">
              <span>Total before taxes</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
