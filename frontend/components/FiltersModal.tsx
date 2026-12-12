"use client";

import React, { useState } from "react";
import { Check, X } from "lucide-react";
import { AMENITIES_OPTIONS, PROPERTY_TYPES } from "@/lib/utils";
import { ListingFilters } from "@/types";

interface FiltersModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: ListingFilters;
  onApply: (next: Partial<ListingFilters>) => void;
  onClearAll: () => void;
}

const ROOM_OPTIONS = [0, 1, 2, 3, 4] as const;

export function FiltersModal(props: FiltersModalProps) {
  if (!props.isOpen) return null;
  const filterKey = JSON.stringify({
    minPrice: props.filters.minPrice,
    maxPrice: props.filters.maxPrice,
    propertyTypes: props.filters.propertyTypes,
    minBedrooms: props.filters.minBedrooms,
    minBeds: props.filters.minBeds,
    minBathrooms: props.filters.minBathrooms,
    amenities: props.filters.amenities,
  });
  return <FiltersModalContent key={filterKey} {...props} />;
}

function FiltersModalContent({
  onClose,
  filters,
  onApply,
  onClearAll,
}: FiltersModalProps) {
  const [minPrice, setMinPrice] = useState<string>(
    filters.minPrice ? String(filters.minPrice) : ""
  );
  const [maxPrice, setMaxPrice] = useState<string>(
    filters.maxPrice ? String(filters.maxPrice) : ""
  );
  const [propertyTypes, setPropertyTypes] = useState<string[]>(
    filters.propertyTypes
  );
  const [minBedrooms, setMinBedrooms] = useState<number>(filters.minBedrooms);
  const [minBeds, setMinBeds] = useState<number>(filters.minBeds);
  const [minBathrooms, setMinBathrooms] = useState<number>(filters.minBathrooms);
  const [amenities, setAmenities] = useState<string[]>(filters.amenities);

  const togglePropertyType = (pt: string) => {
    setPropertyTypes((prev) =>
      prev.includes(pt) ? prev.filter((item) => item !== pt) : [...prev, pt]
    );
  };

  const toggleAmenity = (amenity: string) => {
    setAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((item) => item !== amenity)
        : [...prev, amenity]
    );
  };

  const handleApply = () => {
    const parsedMin = minPrice.trim() ? Math.max(0, Number(minPrice)) : undefined;
    const parsedMax = maxPrice.trim() ? Math.max(0, Number(maxPrice)) : undefined;
    onApply({
      minPrice: Number.isFinite(parsedMin) ? parsedMin : undefined,
      maxPrice: Number.isFinite(parsedMax) ? parsedMax : undefined,
      propertyTypes,
      minBedrooms,
      minBeds,
      minBathrooms,
      amenities,
      page: 1,
    });
    onClose();
  };

  const handleClear = () => {
    setMinPrice("");
    setMaxPrice("");
    setPropertyTypes([]);
    setMinBedrooms(0);
    setMinBeds(0);
    setMinBathrooms(0);
    setAmenities([]);
    onClearAll();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EBEBEB] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F7F7F7]"
          >
            <X className="h-4 w-4 text-[#222222]" />
          </button>
          <h2 className="text-base font-bold text-[#222222]">Filters</h2>
          <div className="w-8" />
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
          {/* Price Range */}
          <section>
            <h3 className="text-lg font-semibold text-[#222222]">Price range</h3>
            <p className="mt-0.5 text-sm text-[#717171]">
              Nightly prices before fees and taxes (INR)
            </p>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#B0B0B0] px-3.5 py-2 focus-within:border-[#222222]">
                <label className="block text-[11px] font-medium text-[#717171]">
                  Minimum
                </label>
                <div className="flex items-center gap-1 text-sm font-medium text-[#222222]">
                  <span>₹</span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="4,000"
                    className="w-full outline-none"
                  />
                </div>
              </div>
              <div className="rounded-xl border border-[#B0B0B0] px-3.5 py-2 focus-within:border-[#222222]">
                <label className="block text-[11px] font-medium text-[#717171]">
                  Maximum
                </label>
                <div className="flex items-center gap-1 text-sm font-medium text-[#222222]">
                  <span>₹</span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="30,000+"
                    className="w-full outline-none"
                  />
                </div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setMinPrice("");
                  setMaxPrice("7000");
                }}
                className="rounded-full border border-[#DDDDDD] px-3 py-1 text-xs font-medium text-[#222222] hover:border-[#222222]"
              >
                Under ₹7,000
              </button>
              <button
                type="button"
                onClick={() => {
                  setMinPrice("7000");
                  setMaxPrice("15000");
                }}
                className="rounded-full border border-[#DDDDDD] px-3 py-1 text-xs font-medium text-[#222222] hover:border-[#222222]"
              >
                ₹7,000 – ₹15,000
              </button>
              <button
                type="button"
                onClick={() => {
                  setMinPrice("15000");
                  setMaxPrice("");
                }}
                className="rounded-full border border-[#DDDDDD] px-3 py-1 text-xs font-medium text-[#222222] hover:border-[#222222]"
              >
                ₹15,000+
              </button>
            </div>
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* Property Type */}
          <section>
            <h3 className="text-lg font-semibold text-[#222222]">
              Property type
            </h3>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {PROPERTY_TYPES.map((pt) => {
                const selected = propertyTypes.includes(pt);
                return (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => togglePropertyType(pt)}
                    className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                      selected
                        ? "border-[#222222] bg-[#F7F7F7] font-semibold text-[#222222] ring-1 ring-[#222222]"
                        : "border-[#DDDDDD] bg-white text-[#222222] hover:border-[#222222]"
                    }`}
                  >
                    {pt}
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* Rooms & Beds */}
          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-[#222222]">
              Rooms and beds
            </h3>
            {[
              { label: "Bedrooms", value: minBedrooms, setter: setMinBedrooms },
              { label: "Beds", value: minBeds, setter: setMinBeds },
              { label: "Bathrooms", value: minBathrooms, setter: setMinBathrooms },
            ].map((row) => (
              <div
                key={row.label}
                className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="text-sm font-medium text-[#222222]">
                  {row.label}
                </span>
                <div className="flex flex-wrap gap-2">
                  {ROOM_OPTIONS.map((num) => {
                    const active = row.value === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => row.setter(num)}
                        className={`min-w-[52px] rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                          active
                            ? "border-[#222222] bg-[#222222] text-white"
                            : "border-[#DDDDDD] bg-white text-[#222222] hover:border-[#222222]"
                        }`}
                      >
                        {num === 0 ? "Any" : `${num}+`}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* Amenities */}
          <section>
            <h3 className="text-lg font-semibold text-[#222222]">Amenities</h3>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {AMENITIES_OPTIONS.map((amenity) => {
                const checked = amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className="flex items-center gap-3 rounded-lg py-1.5 text-left text-sm text-[#222222] hover:opacity-80"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${
                        checked
                          ? "border-[#222222] bg-[#222222] text-white"
                          : "border-[#B0B0B0] bg-white"
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                    </span>
                    <span>{amenity}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#EBEBEB] px-6 py-4">
          <button
            type="button"
            onClick={handleClear}
            className="text-sm font-semibold text-[#222222] underline hover:text-[#717171]"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="rounded-xl bg-[#222222] px-6 py-3 text-sm font-semibold text-white transition hover:bg-black"
          >
            Show places
          </button>
        </div>
      </div>
    </div>
  );
}
