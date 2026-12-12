"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { ListingCard } from "@/components/ListingCard";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { WishlistItem } from "@/types";

export default function WishlistsPage() {
  const {
    user,
    isLoading: authLoading,
    wishlistIds,
    openAuthModal,
    switchDemoAccount,
  } = useAuth();

  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;
    if (!user) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setItems([]);
          setLoading(false);
        }
      });
      return () => {
        cancelled = true;
      };
    }

    api.wishlists
      .list()
      .then((data) => {
        if (!cancelled) setItems(data);
      })
      .catch((err) => {
        if (!cancelled) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load wishlists"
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

  // Keep UI immediately in sync when user toggles heart icon on any card
  const visibleItems = items.filter((item) => wishlistIds.has(item.listing_id));

  if (authLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
        <div className="h-8 w-44 animate-pulse rounded bg-[#EBEBEB]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[680px] px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#DDDDDD] bg-white p-8 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF0F3] text-[#FF385C]">
            <Heart className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#222222]">
            Log in to view your wishlists
          </h1>
          <p className="mt-2 text-sm text-[#717171]">
            Save your favourite villas, cottages, and heritage stays to plan
            your next trip.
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
    <div className="mx-auto max-w-[1440px] px-4 py-8 pb-20 sm:px-6 lg:px-10">
      <div className="border-b border-[#EBEBEB] pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-[#222222]">
          Wishlists
        </h1>
        <p className="mt-1 text-sm text-[#717171]">
          {visibleItems.length}{" "}
          {visibleItems.length === 1 ? "saved stay" : "saved stays"}
        </p>
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="animate-pulse space-y-3">
              <div className="aspect-square w-full rounded-xl bg-[#EBEBEB]" />
              <div className="h-4 w-3/4 rounded bg-[#EBEBEB]" />
              <div className="h-4 w-1/2 rounded bg-[#EBEBEB]" />
            </div>
          ))}
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-[#EBEBEB] bg-[#F7F7F7]/60 px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm">
            <Heart className="h-7 w-7 text-[#FF385C]" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-[#222222]">
            Create your first wishlist
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-[#717171]">
            As you search, tap the heart icon to save your favourite places and
            experiences here.
          </p>
          <Link
            href="/"
            className="mt-6 rounded-xl bg-[#222222] px-6 py-3 text-sm font-semibold text-white transition hover:bg-black"
          >
            Start exploring
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {visibleItems.map((item) => (
            <ListingCard key={item.listing_id} listing={item.listing} />
          ))}
        </div>
      )}
    </div>
  );
}
