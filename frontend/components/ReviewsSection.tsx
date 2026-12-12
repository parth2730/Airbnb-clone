"use client";

import React, { useState } from "react";
import { format, parseISO } from "date-fns";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { RatingBreakdown, Review } from "@/types";

interface ReviewsSectionProps {
  listingId: number;
  breakdown: RatingBreakdown;
  reviews: Review[];
  onReviewAdded: () => Promise<void> | void;
}

const BREAKDOWN_LABELS: Array<{ key: keyof Omit<RatingBreakdown, "overall" | "count">; label: string }> = [
  { key: "cleanliness", label: "Cleanliness" },
  { key: "accuracy", label: "Accuracy" },
  { key: "checkin", label: "Check-in" },
  { key: "communication", label: "Communication" },
  { key: "location", label: "Location" },
  { key: "value", label: "Value" },
];

export function ReviewsSection({
  listingId,
  breakdown,
  reviews,
  onReviewAdded,
}: ReviewsSectionProps) {
  const { user, openAuthModal } = useAuth();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal("login");
      return;
    }
    if (comment.trim().length < 5) {
      toast.error("Please write at least 5 characters for your review.");
      return;
    }

    setSubmitting(true);
    try {
      await api.reviews.create(listingId, {
        cleanliness: rating,
        accuracy: rating,
        checkin: rating,
        communication: rating,
        location: rating,
        value: rating,
        comment: comment.trim(),
      });
      setComment("");
      setRating(5);
      toast.success("Review published! Thank you for sharing.");
      await onReviewAdded();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit review"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const activeStar = hoverRating ?? rating;

  return (
    <section id="reviews" className="border-t border-[#EBEBEB] pt-10">
      {/* Header */}
      <div className="flex items-center gap-2 text-2xl font-bold text-[#222222]">
        <Star className="h-6 w-6 fill-[#222222] text-[#222222]" />
        {breakdown.count > 0 ? (
          <span>
            {breakdown.overall.toFixed(2)} · {breakdown.count}{" "}
            {breakdown.count === 1 ? "review" : "reviews"}
          </span>
        ) : (
          <span>No reviews yet</span>
        )}
      </div>

      {/* 6-Category Rating Bars */}
      {breakdown.count > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-x-16 gap-y-3 sm:grid-cols-2">
          {BREAKDOWN_LABELS.map(({ key, label }) => {
            const val = breakdown[key];
            const pct = Math.min(100, Math.max(0, (val / 5) * 100));
            return (
              <div
                key={key}
                className="flex items-center justify-between gap-4 text-sm"
              >
                <span className="text-[#222222]">{label}</span>
                <div className="flex items-center gap-3">
                  <div className="h-1 w-28 overflow-hidden rounded-full bg-[#EBEBEB]">
                    <div
                      className="h-full rounded-full bg-[#222222]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-7 text-right text-xs font-semibold text-[#222222]">
                    {val.toFixed(1)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Review Cards Grid */}
      {reviews.length > 0 && (
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
          {reviews.map((review) => {
            const dateStr = review.created_at
              ? format(parseISO(review.created_at), "MMMM yyyy")
              : "Recent";

            return (
              <div key={review.id} className="space-y-3">
                <div className="flex items-center gap-3">
                  {review.author?.avatar_url ? (
                    <img
                      src={review.author.avatar_url}
                      alt={review.author.name}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#222222] text-sm font-bold text-white">
                      {review.author?.name?.charAt(0).toUpperCase() || "G"}
                    </div>
                  )}
                  <div>
                    <div className="text-sm font-semibold text-[#222222]">
                      {review.author?.name || "Guest"}
                    </div>
                    <div className="text-xs text-[#717171]">{dateStr}</div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < Math.round(review.rating)
                          ? "fill-[#222222] text-[#222222]"
                          : "text-[#DDDDDD]"
                      }`}
                    />
                  ))}
                  <span className="ml-1.5 text-xs font-semibold text-[#222222]">
                    {review.rating.toFixed(1)}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[#222222]">
                  {review.comment}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Leave a Review Form */}
      <div className="mt-10 rounded-2xl border border-[#DDDDDD] bg-[#F7F7F7]/60 p-6">
        <h3 className="text-lg font-bold text-[#222222]">Leave a review</h3>
        {!user ? (
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[#717171]">
              Log in or switch to a Demo Account to share your stay experience.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="shrink-0 rounded-xl bg-[#222222] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-black"
            >
              Log in to review
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#717171]">
                Your rating ({rating} / 5)
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="p-0.5 transition hover:scale-110"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= activeStar
                          ? "fill-[#FF385C] text-[#FF385C]"
                          : "text-[#B0B0B0]"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#717171]">
                Your experience
              </label>
              <textarea
                rows={3}
                required
                minLength={5}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share highlights about the property, cleanliness, location, and host hospitality..."
                className="w-full rounded-xl border border-[#B0B0B0] bg-white px-4 py-3 text-sm text-[#222222] outline-none transition focus:border-[#222222]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#222222] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-black disabled:opacity-60"
            >
              {submitting ? "Posting review..." : "Submit review"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
