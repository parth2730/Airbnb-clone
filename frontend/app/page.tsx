"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  List,
  Map as MapIcon,
  SearchX,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { CategoryBar } from "@/components/CategoryBar";
import { CuratedCarouselSection } from "@/components/CuratedCarouselSection";
import { FiltersModal } from "@/components/FiltersModal";
import { ListingCard } from "@/components/ListingCard";
import { MapView } from "@/components/MapView";
import { PromoDiscoveryStrip } from "@/components/PromoDiscoveryStrip";
import { api } from "@/lib/api";
import { formatINR } from "@/lib/utils";
import {
  ListingCard as ListingCardType,
  ListingFilters,
  PaginatedListings,
} from "@/types";

const DEFAULT_LIMIT = 15;

const QUICK_FILTER_PILLS: Array<{ label: string; amenity: string }> = [
  { label: "Wi-Fi", amenity: "Wifi" },
  { label: "Kitchen", amenity: "Kitchen" },
  { label: "Washing machine", amenity: "Washer" },
  { label: "Free parking", amenity: "Free parking" },
  { label: "Air conditioning", amenity: "Air conditioning" },
  { label: "Pool", amenity: "Pool" },
  { label: "Breakfast", amenity: "Breakfast" },
  { label: "Fireplace", amenity: "Fireplace" },
  { label: "Mountain view", amenity: "Mountain view" },
  { label: "Beach access", amenity: "Beach access" },
  { label: "Dedicated workspace", amenity: "Dedicated workspace" },
];

function parseFiltersFromSearchParams(sp: URLSearchParams): ListingFilters {
  const minPriceRaw = sp.get("min_price");
  const maxPriceRaw = sp.get("max_price");
  const propRaw = sp.get("property_type");
  const amenRaw = sp.get("amenities");

  return {
    search: sp.get("search") || "",
    category: sp.get("category") || "All",
    checkIn: sp.get("check_in") || undefined,
    checkOut: sp.get("check_out") || undefined,
    guests: Math.max(1, Number(sp.get("guests") || "1") || 1),
    minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
    maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
    propertyTypes: propRaw ? propRaw.split(",").filter(Boolean) : [],
    minBedrooms: Number(sp.get("min_bedrooms") || "0") || 0,
    minBeds: Number(sp.get("min_beds") || "0") || 0,
    minBathrooms: Number(sp.get("min_bathrooms") || "0") || 0,
    amenities: amenRaw ? amenRaw.split(",").filter(Boolean) : [],
    page: Math.max(1, Number(sp.get("page") || "1") || 1),
    limit: DEFAULT_LIMIT,
  };
}

function buildSearchParams(
  filters: ListingFilters,
  preserveSplitView: boolean
): string {
  const params = new URLSearchParams();
  if (preserveSplitView) params.set("view", "split");
  if (filters.search.trim()) params.set("search", filters.search.trim());
  if (filters.category && filters.category !== "All") {
    params.set("category", filters.category);
  }
  if (filters.checkIn && filters.checkOut) {
    params.set("check_in", filters.checkIn);
    params.set("check_out", filters.checkOut);
  }
  if (filters.guests > 1) params.set("guests", String(filters.guests));
  if (filters.minPrice !== undefined && filters.minPrice > 0) {
    params.set("min_price", String(filters.minPrice));
  }
  if (filters.maxPrice !== undefined && filters.maxPrice > 0) {
    params.set("max_price", String(filters.maxPrice));
  }
  if (filters.propertyTypes.length > 0) {
    params.set("property_type", filters.propertyTypes.join(","));
  }
  if (filters.minBedrooms > 0) {
    params.set("min_bedrooms", String(filters.minBedrooms));
  }
  if (filters.minBeds > 0) params.set("min_beds", String(filters.minBeds));
  if (filters.minBathrooms > 0) {
    params.set("min_bathrooms", String(filters.minBathrooms));
  }
  if (filters.amenities.length > 0) {
    params.set("amenities", filters.amenities.join(","));
  }
  if (filters.page > 1) params.set("page", String(filters.page));
  return params.toString();
}

function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "all";
  const viewMode = searchParams.get("view");

  const filters = useMemo(
    () => parseFiltersFromSearchParams(searchParams),
    [searchParams]
  );

  const [data, setData] = useState<PaginatedListings | null>(null);
  const [curatedPool, setCuratedPool] = useState<ListingCardType[]>([]);
  const [mapListings, setMapListings] = useState<ListingCardType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showMobileMap, setShowMobileMap] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeModalFilterCount = useMemo(() => {
    let count = 0;
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) count += 1;
    if (filters.propertyTypes.length > 0) count += filters.propertyTypes.length;
    if (filters.minBedrooms > 0) count += 1;
    if (filters.minBeds > 0) count += 1;
    if (filters.minBathrooms > 0) count += 1;
    if (filters.amenities.length > 0) count += filters.amenities.length;
    return count;
  }, [filters]);

  const hasAnyActiveFilter =
    Boolean(filters.search.trim()) ||
    filters.category !== "All" ||
    Boolean(filters.checkIn && filters.checkOut) ||
    filters.guests > 1 ||
    activeModalFilterCount > 0;

  const isSplitResultsView = viewMode === "split" || hasAnyActiveFilter;

  const updateFilters = useCallback(
    (patch: Partial<ListingFilters>, forceSplit?: boolean) => {
      const next: ListingFilters = { ...filters, ...patch };
      const qs = buildSearchParams(
        next,
        forceSplit ?? (viewMode === "split")
      );
      router.push(qs ? `/?${qs}` : "/");
    },
    [filters, router, viewMode]
  );

  const toggleQuickAmenity = (amenity: string) => {
    const exists = filters.amenities.includes(amenity);
    const nextAmenities = exists
      ? filters.amenities.filter((a) => a !== amenity)
      : [...filters.amenities, amenity];
    updateFilters({ amenities: nextAmenities, page: 1 }, true);
  };

  const clearAllFilters = useCallback(() => {
    setShowMobileMap(false);
    router.push("/");
  }, [router]);

  const showCuratedSections =
    !isSplitResultsView && filters.page === 1 && !showMobileMap;

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        setLoading(true);
        setError(null);
      }
    });

    const mainFetch = api.listings.list(filters);
    const mapOrCuratedFetch =
      showCuratedSections || showMobileMap || isSplitResultsView
        ? api.listings.list({
            ...filters,
            page: 1,
            limit: 50,
          })
        : Promise.resolve(null);

    Promise.all([mainFetch, mapOrCuratedFetch])
      .then(([result, extraResult]) => {
        if (cancelled) return;
        setData(result);
        if (extraResult) {
          if (showCuratedSections) setCuratedPool(extraResult.items);
          setMapListings(extraResult.items);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load stays"
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filters, showMobileMap, showCuratedSections, isSplitResultsView]);

  const guestFavouritesRow = useMemo(() => {
    const favs = curatedPool.filter(
      (item) =>
        item.country === "India" &&
        (item.is_guest_favourite || (item.average_rating ?? 0) >= 4.7)
    );
    return (favs.length > 0 ? favs : curatedPool).slice(0, 10);
  }, [curatedPool]);

  const mountainAndCabinRow = useMemo(() => {
    const mountainCats = new Set([
      "Mountains",
      "Cabins",
      "Treehouses",
      "Countryside",
      "Farms",
    ]);
    const filtered = curatedPool.filter((item) =>
      mountainCats.has(item.category)
    );
    return (filtered.length > 0 ? filtered : curatedPool).slice(0, 10);
  }, [curatedPool]);

  const scrollToAllStays = () => {
    document
      .getElementById("all-stays-grid")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (activeTab === "experiences" || activeTab === "services") {
    const isExp = activeTab === "experiences";
    return (
      <div className="mx-auto max-w-[960px] px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-[#EBEBEB] bg-white p-10 shadow-[0_8px_28px_rgba(0,0,0,0.06)]">
          <span className="inline-block rounded-full bg-[#F7F7F7] px-3 py-1 text-xs font-semibold text-[#717171]">
            Coming Soon to Airbnb India
          </span>
          <h1 className="mt-3 text-3xl font-bold text-[#222222]">
            {isExp
              ? "Airbnb Experiences across India"
              : "Airbnb Services at your stay"}
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#717171]">
            {isExp
              ? "Curated heritage walks in Jaipur, private backwater culinary sessions in Kerala, and Himalayan sunrise treks led by local experts are launching soon."
              : "Private chefs, wellness massages, airport transfers, and local photography add-ons for your Airbnb India stay are rolling out soon."}
          </p>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="mt-7 rounded-full bg-[#FF385C] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#E31C5F]"
          >
            Browse Homes instead
          </button>
        </div>
      </div>
    );
  }

  const items = data?.items || [];
  const totalPages = data?.total_pages || 1;

  const renderPagination = () => {
    if (totalPages <= 1) return null;
    return (
      <div className="mt-10 flex flex-col items-center justify-center gap-3 pt-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={filters.page <= 1}
            onClick={() => {
              updateFilters({ page: filters.page - 1 });
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex h-10 items-center gap-1 rounded-full border border-[#DDDDDD] px-4 text-sm font-semibold text-[#222222] transition hover:border-[#222222] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const pageNum = idx + 1;
              const active = pageNum === filters.page;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => {
                    updateFilters({ page: pageNum });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition ${
                    active
                      ? "bg-[#222222] text-white"
                      : "text-[#222222] hover:bg-[#F7F7F7]"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={!data?.has_more}
            onClick={() => {
              updateFilters({ page: filters.page + 1 });
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex h-10 items-center gap-1 rounded-full border border-[#DDDDDD] px-4 text-sm font-semibold text-[#222222] transition hover:border-[#222222] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <p className="text-xs text-[#717171]">
          Showing {(filters.page - 1) * filters.limit + 1}–
          {Math.min(filters.page * filters.limit, data?.total || 0)} of{" "}
          {data?.total || 0} stays
        </p>
      </div>
    );
  };

  // =========================================================================
  // VIEW A: SPLIT-SCREEN SEARCH RESULTS (Matching recording frame 00:03)
  // =========================================================================
  if (isSplitResultsView) {
    return (
      <div className="pb-20">
        {/* Quick Filter Pills Bar */}
        <div className="border-b border-[#EBEBEB] bg-white">
          <div className="mx-auto flex max-w-[1440px] items-center gap-2.5 overflow-x-auto px-4 py-3 no-scrollbar sm:px-6 lg:px-10">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className={`relative flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                activeModalFilterCount > 0
                  ? "border-[#222222] bg-[#F7F7F7] text-[#222222]"
                  : "border-[#DDDDDD] bg-white text-[#222222] hover:border-[#222222]"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
              {activeModalFilterCount > 0 && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#FF385C] text-[10px] font-bold text-white">
                  {activeModalFilterCount}
                </span>
              )}
            </button>

            <div className="h-5 w-px shrink-0 bg-[#EBEBEB]" />

            {QUICK_FILTER_PILLS.map(({ label, amenity }) => {
              const active = filters.amenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => toggleQuickAmenity(amenity)}
                  className={`shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition ${
                    active
                      ? "border-[#222222] bg-[#222222] font-semibold text-white"
                      : "border-[#DDDDDD] bg-white text-[#222222] hover:border-[#222222]"
                  }`}
                >
                  {label}
                </button>
              );
            })}

            {hasAnyActiveFilter && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="ml-auto shrink-0 pl-2 text-xs font-semibold text-[#222222] underline hover:text-[#FF385C]"
              >
                Clear all
              </button>
            )}
          </div>
        </div>

        {/* Split Layout: Left Listings Grid | Right Sticky Interactive Map */}
        <div className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 lg:px-10">
          {error && (
            <div className="mb-6 rounded-2xl border border-[#FFCDD2] bg-[#FFF5F5] p-6 text-center">
              <p className="text-sm font-semibold text-[#222222]">{error}</p>
            </div>
          )}

          {showMobileMap ? (
            <div className="lg:hidden">
              <MapView
                listings={mapListings.length > 0 ? mapListings : items}
                heightClass="h-[calc(100vh-200px)] min-h-[480px]"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1fr)_44%]">
              {/* Left Column: Stays Count + Grid */}
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <h1 className="text-sm font-semibold text-[#222222]">
                    {loading
                      ? "Searching homes..."
                      : `${data?.total ?? 0} ${
                          (data?.total ?? 0) === 1 ? "home" : "homes"
                        }${filters.search ? ` in ${filters.search}` : ""}`}
                  </h1>
                  {(filters.minPrice || filters.maxPrice) && (
                    <span className="rounded-full bg-[#F7F7F7] px-2.5 py-0.5 text-xs font-medium text-[#717171]">
                      {filters.minPrice ? formatINR(filters.minPrice) : "₹0"} –{" "}
                      {filters.maxPrice ? formatINR(filters.maxPrice) : "Any"}
                    </span>
                  )}
                </div>

                {loading ? (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, idx) => (
                      <div key={idx} className="animate-pulse space-y-3">
                        <div className="aspect-square w-full rounded-xl bg-[#EBEBEB]" />
                        <div className="h-4 w-3/4 rounded bg-[#EBEBEB]" />
                        <div className="h-3.5 w-1/2 rounded bg-[#EBEBEB]" />
                      </div>
                    ))}
                  </div>
                ) : items.length === 0 ? (
                  <div className="my-10 flex flex-col items-center justify-center rounded-2xl border border-[#EBEBEB] bg-[#F7F7F7]/60 px-6 py-14 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm">
                      <SearchX className="h-6 w-6 text-[#717171]" />
                    </div>
                    <h2 className="mt-4 text-lg font-bold text-[#222222]">
                      No exact matches found
                    </h2>
                    <p className="mt-1 max-w-sm text-sm text-[#717171]">
                      Try removing some filters or exploring nearby dates.
                    </p>
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="mt-5 rounded-xl bg-[#222222] px-5 py-2.5 text-sm font-semibold text-white hover:bg-black"
                    >
                      Clear all filters
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
                      {items.map((listing) => (
                        <ListingCard key={listing.id} listing={listing} />
                      ))}
                    </div>
                    {renderPagination()}
                  </>
                )}
              </div>

              {/* Right Column: Sticky Interactive Leaflet Map */}
              <div className="hidden lg:block">
                <div className="sticky top-[92px]">
                  <MapView
                    listings={mapListings.length > 0 ? mapListings : items}
                    heightClass="h-[calc(100vh-124px)] min-h-[540px]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Floating Map Toggle */}
        <button
          type="button"
          onClick={() => setShowMobileMap((prev) => !prev)}
          className="fixed bottom-8 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#222222] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(0,0,0,0.24)] transition hover:scale-105 hover:bg-black lg:hidden"
        >
          {showMobileMap ? (
            <>
              <span>Show list</span>
              <List className="h-4 w-4" />
            </>
          ) : (
            <>
              <span>Show map</span>
              <MapIcon className="h-4 w-4" />
            </>
          )}
        </button>

        <FiltersModal
          isOpen={filtersOpen}
          onClose={() => setFiltersOpen(false)}
          filters={filters}
          onApply={(next) => updateFilters(next, true)}
          onClearAll={clearAllFilters}
        />
      </div>
    );
  }

  // =========================================================================
  // VIEW B: CURATED HOME LANDING (Carousels + 3-Card Promo + Explore Grid)
  // =========================================================================
  return (
    <div className="pb-24">
      <CategoryBar
        selectedCategory={filters.category}
        onSelectCategory={(cat) => updateFilters({ category: cat, page: 1 })}
        activeFilterCount={activeModalFilterCount}
        onOpenFilters={() => setFiltersOpen(true)}
      />

      <div className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 lg:px-10">
        {error && (
          <div className="my-12 rounded-2xl border border-[#FFCDD2] bg-[#FFF5F5] p-8 text-center">
            <p className="text-base font-semibold text-[#222222]">
              Unable to connect to Airbnb India server
            </p>
            <p className="mt-1 text-sm text-[#717171]">{error}</p>
          </div>
        )}

        {showMobileMap ? (
          <MapView listings={mapListings.length > 0 ? mapListings : items} />
        ) : loading ? (
          <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div key={idx} className="animate-pulse space-y-3">
                <div className="aspect-square w-full rounded-xl bg-[#EBEBEB]" />
                <div className="h-4 w-3/4 rounded bg-[#EBEBEB]" />
                <div className="h-3.5 w-1/2 rounded bg-[#EBEBEB]" />
                <div className="h-4 w-1/3 rounded bg-[#EBEBEB]" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-10">
            {showCuratedSections && (
              <>
                <CuratedCarouselSection
                  title="Guest favourite homes across India"
                  subtitle="Indian guests often rate these homes highly"
                  listings={guestFavouritesRow}
                  onTitleClick={scrollToAllStays}
                />

                <PromoDiscoveryStrip
                  onBrowseAll={() => {
                    toast.success(
                      "10% off welcome pricing applied to eligible stays!"
                    );
                    scrollToAllStays();
                  }}
                  onBrowseFavourites={scrollToAllStays}
                  onBrowsePoolHomes={() =>
                    updateFilters({ amenities: ["Pool"], page: 1 }, true)
                  }
                />

                <CuratedCarouselSection
                  title="Popular homes in Manali, Mountains & Estates"
                  subtitle="Handpicked cabins, treehouses, and hillside retreats"
                  listings={mountainAndCabinRow}
                  onTitleClick={() =>
                    updateFilters({ category: "Mountains", page: 1 }, true)
                  }
                />
              </>
            )}

            <section id="all-stays-grid" className="space-y-4">
              {showCuratedSections && (
                <div className="border-t border-[#EBEBEB] pt-8">
                  <h2 className="text-[22px] font-bold tracking-tight text-[#222222]">
                    Explore all stays
                  </h2>
                  <p className="mt-0.5 text-sm text-[#717171]">
                    Browse every villa, haveli, cabin, and coastal home
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {items.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>

              {renderPagination()}
            </section>
          </div>
        )}
      </div>

      {/* Floating Show Map / Show List Toggle */}
      <button
        type="button"
        onClick={() => setShowMobileMap((prev) => !prev)}
        className="fixed bottom-8 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#222222] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(0,0,0,0.24)] transition hover:scale-105 hover:bg-black active:scale-95"
      >
        {showMobileMap ? (
          <>
            <span>Show list</span>
            <List className="h-4 w-4" />
          </>
        ) : (
          <>
            <span>Show map</span>
            <MapIcon className="h-4 w-4" />
          </>
        )}
      </button>

      <FiltersModal
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={filters}
        onApply={(next) => updateFilters(next, true)}
        onClearAll={clearAllFilters}
      />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div key={idx} className="animate-pulse space-y-3">
                <div className="aspect-square w-full rounded-xl bg-[#EBEBEB]" />
                <div className="h-4 w-3/4 rounded bg-[#EBEBEB]" />
                <div className="h-4 w-1/2 rounded bg-[#EBEBEB]" />
              </div>
            ))}
          </div>
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
