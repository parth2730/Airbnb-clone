"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import {
  AlertTriangle,
  Calendar,
  Compass,
  MapPin,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { formatINR } from "@/lib/utils";
import { Booking } from "@/types";

type TripTab = "upcoming" | "past" | "cancelled";

export default function TripsPage() {
  const { user, isLoading: authLoading, openAuthModal, switchDemoAccount } =
    useAuth();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TripTab>("upcoming");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;
    if (!user) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setBookings([]);
          setLoading(false);
        }
      });
      return () => {
        cancelled = true;
      };
    }

    api.bookings
      .myTrips()
      .then((data) => {
        if (!cancelled) setBookings(data);
      })
      .catch((err) => {
        if (!cancelled) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load your trips"
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, user]);

  const todayStr = format(new Date(), "yyyy-MM-dd");

  const categorized = useMemo(() => {
    const upcoming: Booking[] = [];
    const past: Booking[] = [];
    const cancelled: Booking[] = [];

    for (const b of bookings) {
      if (b.status === "cancelled") {
        cancelled.push(b);
      } else if (b.check_out < todayStr) {
        past.push(b);
      } else {
        upcoming.push(b);
      }
    }
    return { upcoming, past, cancelled };
  }, [bookings, todayStr]);

  const displayedBookings = categorized[activeTab];

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const updated = await api.bookings.cancel(cancelTarget.id);
      setBookings((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      toast.success("Reservation cancelled and dates released.");
      setCancelTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to cancel reservation"
      );
    } finally {
      setCancelling(false);
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6 lg:px-10">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-44 rounded bg-[#EBEBEB]" />
          <div className="h-36 rounded-2xl bg-[#EBEBEB]" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[680px] px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#DDDDDD] bg-white p-8 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF0F3] text-[#FF385C]">
            <Compass className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#222222]">
            Log in to view your trips
          </h1>
          <p className="mt-2 text-sm text-[#717171]">
            Access your upcoming reservations, past stays across India, and
            booking receipts.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="rounded-xl bg-[#FF385C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#E31C5F]"
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => switchDemoAccount("guest")}
              className="rounded-xl border border-[#222222] px-6 py-3 text-sm font-semibold text-[#222222] transition hover:bg-[#F7F7F7]"
            >
              Use Demo Guest Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-8 pb-20 sm:px-6 lg:px-10">
      <div className="flex flex-col justify-between gap-4 border-b border-[#EBEBEB] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#222222]">
            Trips
          </h1>
          <p className="mt-1 text-sm text-[#717171]">
            Manage your upcoming stays, past journeys, and cancellations.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-xl border border-[#222222] px-4 py-2 text-sm font-semibold text-[#222222] transition hover:bg-[#F7F7F7]"
        >
          Explore more stays
        </Link>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-2 border-b border-[#EBEBEB]">
        {(
          [
            { id: "upcoming", label: "Upcoming", count: categorized.upcoming.length },
            { id: "past", label: "Past", count: categorized.past.length },
            { id: "cancelled", label: "Cancelled", count: categorized.cancelled.length },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
                active
                  ? "border-[#222222] text-[#222222]"
                  : "border-transparent text-[#717171] hover:text-[#222222]"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {/* Trip Cards */}
      {loading ? (
        <div className="mt-6 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-2xl bg-[#EBEBEB]"
            />
          ))}
        </div>
      ) : displayedBookings.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#EBEBEB] bg-[#F7F7F7]/60 px-6 py-14 text-center">
          <h2 className="text-lg font-bold text-[#222222]">
            No {activeTab} trips
          </h2>
          <p className="mt-1 text-sm text-[#717171]">
            {activeTab === "upcoming"
              ? "Time to dust off your bags and start planning your next Indian getaway."
              : `You don't have any ${activeTab} reservations yet.`}
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-xl bg-[#FF385C] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#E31C5F]"
          >
            Start searching
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {displayedBookings.map((booking) => {
            const cover =
              booking.listing.cover_image ||
              "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80";

            const isCancelled = booking.status === "cancelled";

            return (
              <div
                key={booking.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#DDDDDD] bg-white shadow-sm transition hover:shadow-md sm:flex-row"
              >
                <Link
                  href={`/listings/${booking.listing_id}`}
                  className="relative h-48 w-full shrink-0 bg-[#F7F7F7] sm:h-auto sm:w-64"
                >
                  <img
                    src={cover}
                    alt={booking.listing.title}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isCancelled
                            ? "bg-[#F3F4F6] text-[#6B7280]"
                            : "bg-[#ECFDF5] text-[#047857]"
                        }`}
                      >
                        {isCancelled ? "Cancelled" : "Confirmed"}
                      </span>
                      <span className="text-xs font-medium uppercase tracking-wide text-[#717171]">
                        Booking #{booking.id} · {booking.payment_method}
                      </span>
                    </div>

                    <Link
                      href={`/listings/${booking.listing_id}`}
                      className="mt-2 block text-lg font-bold text-[#222222] hover:underline"
                    >
                      {booking.listing.title}
                    </Link>

                    <div className="mt-1 flex items-center gap-1.5 text-sm text-[#717171]">
                      <MapPin className="h-4 w-4 shrink-0" />
                      <span>
                        {booking.listing.city}, {booking.listing.state},{" "}
                        {booking.listing.country} · Hosted by{" "}
                        {booking.listing.host_name}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#222222]">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-[#717171]" />
                        <span className="font-medium">
                          {format(parseISO(booking.check_in), "d MMM yyyy")} →{" "}
                          {format(parseISO(booking.check_out), "d MMM yyyy")}
                        </span>
                        <span className="text-[#717171]">
                          ({booking.nights}{" "}
                          {booking.nights === 1 ? "night" : "nights"})
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-[#717171]" />
                        <span>
                          {booking.guests_count}{" "}
                          {booking.guests_count === 1 ? "guest" : "guests"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EBEBEB] pt-4">
                    <div>
                      <span className="text-xs text-[#717171]">Total paid </span>
                      <span className="text-lg font-bold text-[#222222]">
                        {formatINR(booking.total_price)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <Link
                        href={`/listings/${booking.listing_id}`}
                        className="rounded-xl border border-[#DDDDDD] px-4 py-2 text-xs font-semibold text-[#222222] transition hover:border-[#222222]"
                      >
                        View property
                      </Link>
                      {activeTab === "upcoming" && !isCancelled && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(booking)}
                          className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-2 text-xs font-semibold text-[#B91C1C] transition hover:bg-[#FEE2E2]"
                        >
                          Cancel reservation
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Dialog */}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => setCancelTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C]">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F7F7F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#222222]">
              Cancel reservation?
            </h3>
            <p className="mt-1.5 text-sm text-[#717171]">
              Are you sure you want to cancel your stay at{" "}
              <strong className="text-[#222222]">
                {cancelTarget.listing.title}
              </strong>{" "}
              ({format(parseISO(cancelTarget.check_in), "d MMM")} –{" "}
              {format(parseISO(cancelTarget.check_out), "d MMM yyyy")})? These
              dates will immediately become available for other guests.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-xl border border-[#DDDDDD] px-4 py-2.5 text-sm font-semibold text-[#222222] hover:border-[#222222]"
              >
                Keep trip
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="rounded-xl bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B91C1C] disabled:opacity-60"
              >
                {cancelling ? "Cancelling..." : "Yes, cancel booking"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
