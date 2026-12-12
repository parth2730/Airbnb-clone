"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { differenceInCalendarDays, format } from "date-fns";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Landmark,
  ShieldCheck,
  Smartphone,
  Star,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { formatINR } from "@/lib/utils";
import { ListingDetail } from "@/types";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: ListingDetail;
  checkIn: Date;
  checkOut: Date;
  guestsCount: number;
  onBookingConfirmed: () => Promise<void> | void;
  onConflictRefresh: () => Promise<void> | void;
}

export function CheckoutModal({
  isOpen,
  onClose,
  listing,
  checkIn,
  checkOut,
  guestsCount,
  onBookingConfirmed,
  onConflictRefresh,
}: CheckoutModalProps) {
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [upiId, setUpiId] = useState("traveler@okicici");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const nights = Math.max(1, differenceInCalendarDays(checkOut, checkIn));
  const subtotal = listing.price_per_night * nights;
  const serviceFee = Math.round(subtotal * 0.12);
  const total = subtotal + listing.cleaning_fee + serviceFee;

  const coverUrl =
    listing.images?.[0]?.url ||
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80";

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      await api.bookings.create({
        listing_id: listing.id,
        check_in: format(checkIn, "yyyy-MM-dd"),
        check_out: format(checkOut, "yyyy-MM-dd"),
        guests_count: guestsCount,
        payment_method: paymentMethod,
      });

      toast.success("Reservation confirmed! Enjoy your stay.");
      await onBookingConfirmed();
      onClose();
      router.push("/trips");
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not complete your reservation.";
      setErrorMsg(msg);
      toast.error(msg);
      await onConflictRefresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EBEBEB] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F7F7F7]"
          >
            <X className="h-4 w-4 text-[#222222]" />
          </button>
          <h2 className="text-base font-bold text-[#222222]">
            Confirm and pay
          </h2>
          <span className="rounded-full bg-[#FFF0F3] px-2.5 py-1 text-[11px] font-semibold text-[#FF385C]">
            Mocked Checkout
          </span>
        </div>

        {/* Body */}
        <form onSubmit={handleConfirm} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Mocked Notice */}
          <div className="flex items-start gap-2.5 rounded-xl border border-[#EBEBEB] bg-[#F7F7F7] px-4 py-3 text-xs text-[#717171]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FF385C]" />
            <span>
              <strong className="text-[#222222]">
                Mocked Checkout — No real payment is processed.
              </strong>{" "}
              Confirming persists your booking in SQLite and immediately blocks
              these dates on the property calendar.
            </span>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Listing & Trip Summary */}
          <div className="flex flex-col gap-4 rounded-xl border border-[#DDDDDD] p-4 sm:flex-row">
            <img
              src={coverUrl}
              alt={listing.title}
              className="h-28 w-full rounded-xl object-cover sm:w-32 shrink-0"
            />
            <div className="flex-1 space-y-1">
              <div className="text-xs font-medium text-[#717171]">
                {listing.property_type} in {listing.city}, {listing.state}
              </div>
              <h3 className="text-base font-bold text-[#222222]">
                {listing.title}
              </h3>
              <div className="flex items-center gap-1 text-xs font-semibold text-[#222222]">
                <Star className="h-3.5 w-3.5 fill-[#222222]" />
                {listing.average_rating !== null
                  ? listing.average_rating.toFixed(2)
                  : "New"}
                <span className="font-normal text-[#717171]">
                  ({listing.review_count} reviews)
                </span>
              </div>
              <div className="pt-2 text-xs text-[#222222]">
                <span className="font-semibold">
                  {format(checkIn, "d MMM yyyy")} →{" "}
                  {format(checkOut, "d MMM yyyy")}
                </span>{" "}
                · {nights} {nights === 1 ? "night" : "nights"} · {guestsCount}{" "}
                {guestsCount === 1 ? "guest" : "guests"}
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-[#222222]">
              Pay with (Mocked)
            </h3>

            <label
              className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition ${
                paymentMethod === "upi"
                  ? "border-[#222222] bg-[#F7F7F7]"
                  : "border-[#DDDDDD] hover:border-[#222222]"
              }`}
            >
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="payment_method"
                  checked={paymentMethod === "upi"}
                  onChange={() => setPaymentMethod("upi")}
                  className="accent-[#222222]"
                />
                <Smartphone className="h-5 w-5 text-[#222222]" />
                <div>
                  <div className="text-sm font-semibold text-[#222222]">
                    UPI (GPay / PhonePe / BHIM)
                  </div>
                  <div className="text-xs text-[#717171]">
                    Instant zero-fee mocked UPI confirmation
                  </div>
                </div>
              </div>
              <CheckCircle2
                className={`h-4 w-4 ${
                  paymentMethod === "upi" ? "text-[#FF385C]" : "text-transparent"
                }`}
              />
            </label>

            {paymentMethod === "upi" && (
              <div className="pl-2">
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okicici"
                  className="w-full rounded-lg border border-[#B0B0B0] px-3.5 py-2 text-sm text-[#222222] outline-none focus:border-[#222222]"
                />
              </div>
            )}

            <label
              className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition ${
                paymentMethod === "card"
                  ? "border-[#222222] bg-[#F7F7F7]"
                  : "border-[#DDDDDD] hover:border-[#222222]"
              }`}
            >
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="payment_method"
                  checked={paymentMethod === "card"}
                  onChange={() => setPaymentMethod("card")}
                  className="accent-[#222222]"
                />
                <CreditCard className="h-5 w-5 text-[#222222]" />
                <div>
                  <div className="text-sm font-semibold text-[#222222]">
                    Credit or Debit Card
                  </div>
                  <div className="text-xs text-[#717171]">
                    Visa / Mastercard / RuPay ending in •••• 4242
                  </div>
                </div>
              </div>
            </label>

            <label
              className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition ${
                paymentMethod === "netbanking"
                  ? "border-[#222222] bg-[#F7F7F7]"
                  : "border-[#DDDDDD] hover:border-[#222222]"
              }`}
            >
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="payment_method"
                  checked={paymentMethod === "netbanking"}
                  onChange={() => setPaymentMethod("netbanking")}
                  className="accent-[#222222]"
                />
                <Landmark className="h-5 w-5 text-[#222222]" />
                <div>
                  <div className="text-sm font-semibold text-[#222222]">
                    Net Banking
                  </div>
                  <div className="text-xs text-[#717171]">
                    HDFC / ICICI / SBI / Axis Bank
                  </div>
                </div>
              </div>
            </label>
          </div>

          {/* Price Details */}
          <div className="space-y-2.5 rounded-xl border border-[#EBEBEB] bg-[#F7F7F7]/60 p-4 text-sm text-[#222222]">
            <h3 className="text-base font-bold text-[#222222]">
              Price details
            </h3>
            <div className="flex justify-between">
              <span>
                {formatINR(listing.price_per_night)} × {nights}{" "}
                {nights === 1 ? "night" : "nights"}
              </span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Cleaning fee</span>
              <span>{formatINR(listing.cleaning_fee)}</span>
            </div>
            <div className="flex justify-between">
              <span>Airbnb service fee (12%)</span>
              <span>{formatINR(serviceFee)}</span>
            </div>
            <div className="flex justify-between border-t border-[#DDDDDD] pt-2.5 text-base font-bold">
              <span>Total (INR)</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-[#FF385C] to-[#E31C5F] py-3.5 text-base font-semibold text-white shadow-sm transition hover:brightness-95 disabled:opacity-60"
          >
            {submitting ? "Confirming reservation..." : `Confirm and pay · ${formatINR(total)}`}
          </button>
        </form>
      </div>
    </div>
  );
}
