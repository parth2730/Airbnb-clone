"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarCheck,
  Edit3,
  ExternalLink,
  Home,
  IndianRupee,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  ListingFormModal,
  ListingPrefillAddress,
} from "@/components/ListingFormModal";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { formatINR } from "@/lib/utils";
import {
  HostDashboardResponse,
  ListingCard,
  ListingDetail,
} from "@/types";

type HostTab = "listings" | "reservations";

const ADDRESS_SUGGESTIONS: Array<ListingPrefillAddress & { label: string }> = [
  {
    label: "Assagao, North Goa, Goa",
    address: "Bouta Waddo, Assagao",
    city: "Goa",
    state: "Goa",
    latitude: 15.5992,
    longitude: 73.7586,
  },
  {
    label: "Old Manali, Himachal Pradesh",
    address: "Manu Temple Road, Old Manali",
    city: "Manali",
    state: "Himachal Pradesh",
    latitude: 32.2572,
    longitude: 77.1734,
  },
  {
    label: "Civil Lines, Jaipur, Rajasthan",
    address: "Jacob Road, Civil Lines",
    city: "Jaipur",
    state: "Rajasthan",
    latitude: 26.9045,
    longitude: 75.7832,
  },
  {
    label: "Lal Ghat, Udaipur, Rajasthan",
    address: "Lal Ghat Road, Old City",
    city: "Udaipur",
    state: "Rajasthan",
    latitude: 24.5794,
    longitude: 73.6815,
  },
  {
    label: "Pali Hill, Bandra West, Mumbai",
    address: "Nargis Dutt Road, Pali Hill",
    city: "Mumbai",
    state: "Maharashtra",
    latitude: 19.0607,
    longitude: 72.8266,
  },
];

export default function HostDashboardPage() {
  const router = useRouter();
  const {
    user,
    isLoading: authLoading,
    openAuthModal,
    switchDemoAccount,
    becomeHost,
    becomeGuest,
  } = useAuth();

  const [dashboard, setDashboard] = useState<HostDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<HostTab>("listings");

  const [formOpen, setFormOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<ListingDetail | null>(null);
  const [prefillAddress, setPrefillAddress] =
    useState<ListingPrefillAddress | null>(null);
  const [loadingEditId, setLoadingEditId] = useState<number | null>(null);

  const [addressQuery, setAddressQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ListingCard | null>(null);
  const [deleting, setDeleting] = useState(false);

  const refreshDashboard = useCallback(async () => {
    try {
      const data = await api.listings.hostDashboard();
      setDashboard(data);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load Host Dashboard"
      );
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;

    if (!user || user.role !== "host") {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setDashboard(null);
          setLoading(false);
        }
      });
      return () => {
        cancelled = true;
      };
    }

    api.listings
      .hostDashboard()
      .then((data) => {
        if (!cancelled) setDashboard(data);
      })
      .catch((err) => {
        if (!cancelled) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load Host Dashboard"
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

  const handleOpenCreate = (prefill?: ListingPrefillAddress | null) => {
    setEditingListing(null);
    setPrefillAddress(prefill ?? null);
    setFormOpen(true);
  };

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = addressQuery.trim();
    const matched = ADDRESS_SUGGESTIONS.find((s) =>
      s.label.toLowerCase().includes(trimmed.toLowerCase()) ||
      s.city.toLowerCase().includes(trimmed.toLowerCase())
    );
    if (matched) {
      handleOpenCreate({
        address: trimmed || matched.address,
        city: matched.city,
        state: matched.state,
        latitude: matched.latitude,
        longitude: matched.longitude,
      });
    } else {
      handleOpenCreate({
        address: trimmed || "Lane 4, Assagao",
        city: "Goa",
        state: "Goa",
        latitude: 15.5992,
        longitude: 73.7586,
      });
    }
    setShowSuggestions(false);
  };

  const handleOpenEdit = async (card: ListingCard) => {
    setLoadingEditId(card.id);
    try {
      const detail = await api.listings.getById(card.id);
      setPrefillAddress(null);
      setEditingListing(detail);
      setFormOpen(true);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load listing details"
      );
    } finally {
      setLoadingEditId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.listings.delete(deleteTarget.id);
      toast.success(`Deleted "${deleteTarget.title}"`);
      setDeleteTarget(null);
      await refreshDashboard();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete listing"
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleSwitchBackToGuest = async () => {
    try {
      await becomeGuest();
      router.push("/");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not switch to guest mode"
      );
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="animate-pulse space-y-6">
          <div className="h-9 w-56 rounded bg-[#EBEBEB]" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="h-72 rounded-3xl bg-[#EBEBEB]" />
            <div className="h-72 rounded-3xl bg-[#EBEBEB]" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[680px] px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#DDDDDD] bg-white p-8 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF0F3] text-[#FF385C]">
            <Home className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#222222]">
            Airbnb your home
          </h1>
          <p className="mt-2 text-sm text-[#717171]">
            Log in or switch to our Demo Superhost account to publish listings,
            manage pricing, and track incoming guest reservations.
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
              onClick={() => switchDemoAccount("host")}
              className="inline-flex items-center gap-2 rounded-xl border border-[#222222] px-6 py-3 text-sm font-semibold text-[#222222] transition hover:bg-[#F7F7F7]"
            >
              <ShieldCheck className="h-4 w-4 text-[#FF385C]" />
              Switch to Demo Host
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (user.role !== "host") {
    return (
      <div className="mx-auto max-w-[720px] px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#DDDDDD] bg-white p-8 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF0F3] text-[#FF385C]">
            <Building2 className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#222222]">
            Ready to host on Airbnb India?
          </h1>
          <p className="mt-2 text-sm text-[#717171]">
            You&apos;re currently signed in as a Guest ({user.name}). Switch to
            Host mode in one click to set up your listing or test the Demo
            Superhost portfolio.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={becomeHost}
              className="rounded-xl bg-[#FF385C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#E31C5F]"
            >
              Become a Host / Switch to Hosting
            </button>
            <button
              type="button"
              onClick={() => switchDemoAccount("host")}
              className="rounded-xl border border-[#222222] px-6 py-3 text-sm font-semibold text-[#222222] transition hover:bg-[#F7F7F7]"
            >
              Switch to Demo Host (Ananya)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const listings = dashboard?.listings || [];
  const reservations = dashboard?.incoming_bookings || [];

  // Show Airbnb's iconic "Set up your Airbnb listing" hero when host has 0 listings
  if (listings.length === 0) {
    const filteredSuggestions = ADDRESS_SUGGESTIONS.filter(
      (s) =>
        !addressQuery.trim() ||
        s.label.toLowerCase().includes(addressQuery.toLowerCase())
    );

    return (
      <div className="mx-auto max-w-[1180px] px-4 py-10 pb-20 sm:px-6 lg:px-10">
        <div className="grid min-h-[calc(100vh-220px)] grid-cols-1 items-center gap-12 lg:grid-cols-2">
          {/* Left Column: Set up your Airbnb listing */}
          <div className="mx-auto flex w-full max-w-[460px] flex-col items-center text-center">
            <h1 className="text-4xl font-bold leading-[1.12] tracking-tight text-[#222222] sm:text-[48px]">
              Set up your Airbnb listing
            </h1>
            <p className="mt-4 max-w-[360px] text-base leading-relaxed text-[#717171]">
              It&apos;s easy to create a great listing – let&apos;s start with
              your address.
            </p>

            {/* Enter your address pill */}
            <div className="relative mt-8 w-full">
              <form
                onSubmit={handleAddressSubmit}
                className="flex items-center rounded-full border border-[#B0B0B0] bg-white py-2 pl-5 pr-2 shadow-sm transition focus-within:border-[#222222] focus-within:shadow-md"
              >
                <Search className="mr-3 h-4 w-4 shrink-0 text-[#222222]" />
                <input
                  type="text"
                  value={addressQuery}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(e) => {
                    setAddressQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  placeholder="Enter your address"
                  className="w-full text-sm text-[#222222] placeholder-[#717171] outline-none"
                />
                <button
                  type="submit"
                  aria-label="Start listing with this address"
                  className="ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FF385C] text-white transition hover:bg-[#E31C5F]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {showSuggestions && filteredSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-[#EBEBEB] bg-white py-1.5 text-left shadow-xl">
                  {filteredSuggestions.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setAddressQuery(preset.label);
                        setShowSuggestions(false);
                        handleOpenCreate({
                          address: preset.address,
                          city: preset.city,
                          state: preset.state,
                          latitude: preset.latitude,
                          longitude: preset.longitude,
                        });
                      }}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-[#222222] hover:bg-[#F7F7F7]"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F7F7F7] text-[#222222]">
                        <MapPin className="h-4 w-4" />
                      </span>
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <p className="mt-5 text-sm text-[#717171]">
              Not listing a home? Host an{" "}
              <button
                type="button"
                onClick={() => router.push("/?tab=experiences")}
                className="font-semibold text-[#222222] underline hover:text-[#FF385C]"
              >
                experience or service
              </button>
              .
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 pt-4 border-t border-[#EBEBEB] w-full">
              <button
                type="button"
                onClick={handleSwitchBackToGuest}
                className="rounded-full border border-[#DDDDDD] px-4 py-2 text-xs font-semibold text-[#222222] transition hover:border-[#222222]"
              >
                Switch to travelling (Guest mode)
              </button>
              <button
                type="button"
                onClick={() => switchDemoAccount("host")}
                className="rounded-full bg-[#F7F7F7] px-4 py-2 text-xs font-semibold text-[#222222] transition hover:bg-[#EBEBEB]"
              >
                Explore Demo Superhost portfolio
              </button>
            </div>
          </div>

          {/* Right Column: Rounded House Photo */}
          <div className="flex justify-center">
            <div className="aspect-square w-full max-w-[490px] overflow-hidden rounded-[32px] bg-[#F7F7F7] shadow-[0_12px_36px_rgba(0,0,0,0.08)]">
              <img
                src="https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=85"
                alt="Charming home exterior ready for hosting on Airbnb"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        <ListingFormModal
          isOpen={formOpen}
          onClose={() => {
            setFormOpen(false);
            setEditingListing(null);
            setPrefillAddress(null);
          }}
          initialListing={editingListing}
          prefillAddress={prefillAddress}
          onSaved={refreshDashboard}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 pb-20 sm:px-6 lg:px-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#EBEBEB] pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold tracking-tight text-[#222222]">
              Host Dashboard
            </h1>
            {user.is_superhost && (
              <span className="rounded-full bg-[#FFF0F3] px-3 py-0.5 text-xs font-bold text-[#FF385C]">
                Superhost
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[#717171]">
            Welcome back, {user.name}. Manage your listings and incoming stays.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSwitchBackToGuest}
            className="rounded-xl border border-[#DDDDDD] px-4 py-3 text-sm font-semibold text-[#222222] transition hover:border-[#222222]"
          >
            Switch to travelling
          </button>
          <button
            type="button"
            onClick={() => handleOpenCreate(null)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF385C] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#E31C5F]"
          >
            <Plus className="h-4 w-4" />
            Create new listing
          </button>
        </div>
      </div>

      {/* 3 Summary Metric Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#EBEBEB] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#717171]">
              Total Listings
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F7F7] text-[#222222]">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-3xl font-bold text-[#222222]">
            {dashboard?.active_listings ?? 0}
          </div>
          <p className="mt-0.5 text-xs text-[#717171]">
            Active properties on Airbnb India
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBEBEB] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#717171]">
              Total Reservations
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F7F7] text-[#222222]">
              <CalendarCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-3xl font-bold text-[#222222]">
            {dashboard?.confirmed_bookings ?? 0}
          </div>
          <p className="mt-0.5 text-xs text-[#717171]">
            Confirmed guest bookings ({dashboard?.total_bookings ?? 0} total)
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBEBEB] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#717171]">
              Total Earnings
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF0F3] text-[#FF385C]">
              <IndianRupee className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-3xl font-bold text-[#222222]">
            {formatINR(dashboard?.total_revenue ?? 0)}
          </div>
          <p className="mt-0.5 text-xs text-[#717171]">
            From confirmed reservations
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex gap-2 border-b border-[#EBEBEB]">
        <button
          type="button"
          onClick={() => setActiveTab("listings")}
          className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === "listings"
              ? "border-[#222222] text-[#222222]"
              : "border-transparent text-[#717171] hover:text-[#222222]"
          }`}
        >
          My Listings ({listings.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("reservations")}
          className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === "reservations"
              ? "border-[#222222] text-[#222222]"
              : "border-transparent text-[#717171] hover:text-[#222222]"
          }`}
        >
          Incoming Reservations ({reservations.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "listings" ? (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((item) => {
            const cover =
              item.images?.[0]?.url ||
              "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80";

            return (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#DDDDDD] bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative aspect-[16/10] w-full bg-[#F7F7F7]">
                  <img
                    src={cover}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-[#222222] shadow-sm">
                    {item.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#717171]">
                        {item.city}, {item.state}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-semibold text-[#222222]">
                        <Star className="h-3.5 w-3.5 fill-[#222222]" />
                        {item.average_rating !== null
                          ? item.average_rating.toFixed(2)
                          : "New"}
                      </span>
                    </div>
                    <h3 className="mt-1 line-clamp-1 text-base font-bold text-[#222222]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#222222]">
                      <span className="font-bold">
                        {formatINR(item.price_per_night)}
                      </span>{" "}
                      <span className="text-[#717171]">/ night</span> ·{" "}
                      <span className="text-xs text-[#717171]">
                        {item.max_guests} guests
                      </span>
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-[#EBEBEB] pt-3">
                    <Link
                      href={`/listings/${item.id}`}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#DDDDDD] py-2 text-xs font-semibold text-[#222222] transition hover:border-[#222222]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      View
                    </Link>
                    <button
                      type="button"
                      disabled={loadingEditId === item.id}
                      onClick={() => handleOpenEdit(item)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#DDDDDD] py-2 text-xs font-semibold text-[#222222] transition hover:border-[#222222] disabled:opacity-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      {loadingEditId === item.id ? "Loading..." : "Edit"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#B91C1C] transition hover:bg-[#FEE2E2]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : reservations.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#EBEBEB] bg-[#F7F7F7]/60 px-6 py-16 text-center">
          <h2 className="text-xl font-bold text-[#222222]">
            No incoming reservations yet
          </h2>
          <p className="mt-1 text-sm text-[#717171]">
            When guests book one of your listings, their trip details and
            payouts will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-[#DDDDDD] bg-white shadow-sm">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-[#EBEBEB] bg-[#F7F7F7] text-xs font-semibold uppercase tracking-wider text-[#717171]">
              <tr>
                <th className="px-5 py-3.5">Guest</th>
                <th className="px-5 py-3.5">Listing</th>
                <th className="px-5 py-3.5">Dates</th>
                <th className="px-5 py-3.5">Guests</th>
                <th className="px-5 py-3.5">Total Payout</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBEBEB]">
              {reservations.map((booking) => {
                const cover =
                  booking.listing.cover_image ||
                  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80";
                const isCancelled = booking.status === "cancelled";

                return (
                  <tr key={booking.id} className="hover:bg-[#F7F7F7]/50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {booking.guest.avatar_url ? (
                          <img
                            src={booking.guest.avatar_url}
                            alt={booking.guest.name}
                            className="h-9 w-9 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#222222] text-xs font-bold text-white">
                            {booking.guest.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="font-semibold text-[#222222]">
                            {booking.guest.name}
                          </div>
                          <div className="text-xs text-[#717171]">
                            Booking #{booking.id}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <Link
                        href={`/listings/${booking.listing_id}`}
                        className="flex items-center gap-3 hover:underline"
                      >
                        <img
                          src={cover}
                          alt={booking.listing.title}
                          className="h-10 w-14 shrink-0 rounded-lg object-cover"
                        />
                        <div className="max-w-[240px]">
                          <div className="truncate font-semibold text-[#222222]">
                            {booking.listing.title}
                          </div>
                          <div className="text-xs text-[#717171]">
                            {booking.listing.city}, {booking.listing.state}
                          </div>
                        </div>
                      </Link>
                    </td>

                    <td className="px-5 py-4 text-[#222222]">
                      <div className="font-medium">
                        {format(parseISO(booking.check_in), "d MMM")} –{" "}
                        {format(parseISO(booking.check_out), "d MMM yyyy")}
                      </div>
                      <div className="text-xs text-[#717171]">
                        {booking.nights}{" "}
                        {booking.nights === 1 ? "night" : "nights"}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-[#222222]">
                      {booking.guests_count}
                    </td>

                    <td className="px-5 py-4 font-bold text-[#222222]">
                      {formatINR(booking.total_price)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isCancelled
                            ? "bg-[#F3F4F6] text-[#6B7280]"
                            : "bg-[#ECFDF5] text-[#047857]"
                        }`}
                      >
                        {isCancelled ? "Cancelled" : "Confirmed"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Listing Modal */}
      <ListingFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingListing(null);
          setPrefillAddress(null);
        }}
        initialListing={editingListing}
        prefillAddress={prefillAddress}
        onSaved={refreshDashboard}
      />

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => setDeleteTarget(null)}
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
                onClick={() => setDeleteTarget(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F7F7F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#222222]">
              Delete listing?
            </h3>
            <p className="mt-1.5 text-sm text-[#717171]">
              Are you sure you want to permanently delete{" "}
              <strong className="text-[#222222]">{deleteTarget.title}</strong>?
              This removes the property, photos, and associated bookings from
              Airbnb India.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[#DDDDDD] px-4 py-2.5 text-sm font-semibold text-[#222222] hover:border-[#222222]"
              >
                Keep listing
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="rounded-xl bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B91C1C] disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
