"use client";

import React, { useState } from "react";
import {
  Check,
  ImagePlus,
  MapPin,
  Plus,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { AMENITIES_OPTIONS, CATEGORIES, PROPERTY_TYPES } from "@/lib/utils";
import { ListingDetail } from "@/types";

export interface ListingPrefillAddress {
  address: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
}

interface ListingFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialListing?: ListingDetail | null;
  prefillAddress?: ListingPrefillAddress | null;
  onSaved: () => Promise<void> | void;
}

interface CityPreset {
  city: string;
  state: string;
  lat: number;
  lng: number;
}

const INDIAN_CITY_PRESETS: CityPreset[] = [
  { city: "Goa", state: "Goa", lat: 15.5992, lng: 73.7586 },
  { city: "Udaipur", state: "Rajasthan", lat: 24.5794, lng: 73.6815 },
  { city: "Manali", state: "Himachal Pradesh", lat: 32.2572, lng: 77.1734 },
  { city: "Jaipur", state: "Rajasthan", lat: 26.9045, lng: 75.7832 },
  { city: "Coorg", state: "Karnataka", lat: 12.3375, lng: 75.7382 },
  { city: "Rishikesh", state: "Uttarakhand", lat: 30.1302, lng: 78.3238 },
  { city: "Alibaug", state: "Maharashtra", lat: 18.7885, lng: 72.8856 },
  { city: "Pondicherry", state: "Puducherry", lat: 11.9316, lng: 79.8342 },
  { city: "Munnar", state: "Kerala", lat: 10.0889, lng: 77.0595 },
  { city: "Lonavala", state: "Maharashtra", lat: 18.6725, lng: 73.4892 },
  { city: "Shimla", state: "Himachal Pradesh", lat: 31.1282, lng: 77.2295 },
  { city: "Mumbai", state: "Maharashtra", lat: 19.0607, lng: 72.8266 },
];

const SAMPLE_PHOTOS = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
];

const FORM_CATEGORIES = CATEGORIES.filter((c) => c !== "All");
const FORM_AMENITIES = [...AMENITIES_OPTIONS, "TV"] as const;

export function ListingFormModal(props: ListingFormModalProps) {
  if (!props.isOpen) return null;
  const modalKey = props.initialListing
    ? `edit-${props.initialListing.id}`
    : `create-${props.prefillAddress?.address || "new"}`;
  return <ListingFormContent key={modalKey} {...props} />;
}

function ListingFormContent({
  onClose,
  initialListing,
  prefillAddress,
  onSaved,
}: ListingFormModalProps) {
  const isEditing = Boolean(initialListing);

  const [title, setTitle] = useState(initialListing?.title || "");
  const [description, setDescription] = useState(
    initialListing?.description || ""
  );
  const [category, setCategory] = useState(
    initialListing?.category || FORM_CATEGORIES[0]
  );
  const [propertyType, setPropertyType] = useState(
    initialListing?.property_type || PROPERTY_TYPES[0]
  );

  const [city, setCity] = useState(
    initialListing?.city || prefillAddress?.city || "Goa"
  );
  const [stateName, setStateName] = useState(
    initialListing?.state || prefillAddress?.state || "Goa"
  );
  const [country, setCountry] = useState(initialListing?.country || "India");
  const [address, setAddress] = useState(
    initialListing?.address || prefillAddress?.address || ""
  );
  const [latitude, setLatitude] = useState<string>(
    String(initialListing?.latitude ?? prefillAddress?.latitude ?? 15.5992)
  );
  const [longitude, setLongitude] = useState<string>(
    String(initialListing?.longitude ?? prefillAddress?.longitude ?? 73.7586)
  );

  const [pricePerNight, setPricePerNight] = useState<string>(
    String(initialListing?.price_per_night ?? 8500)
  );
  const [cleaningFee, setCleaningFee] = useState<string>(
    String(initialListing?.cleaning_fee ?? 800)
  );
  const [maxGuests, setMaxGuests] = useState<string>(
    String(initialListing?.max_guests ?? 4)
  );
  const [bedrooms, setBedrooms] = useState<string>(
    String(initialListing?.bedrooms ?? 2)
  );
  const [beds, setBeds] = useState<string>(String(initialListing?.beds ?? 2));
  const [bathrooms, setBathrooms] = useState<string>(
    String(initialListing?.bathrooms ?? 2)
  );

  const [amenities, setAmenities] = useState<string[]>(
    initialListing?.amenities || ["Wifi", "Air conditioning", "Kitchen"]
  );
  const [imageUrls, setImageUrls] = useState<string[]>(
    initialListing?.images?.map((img) => img.url) || []
  );
  const [newImageUrl, setNewImageUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const applyCityPreset = (preset: CityPreset) => {
    setCity(preset.city);
    setStateName(preset.state);
    setCountry("India");
    setLatitude(String(preset.lat));
    setLongitude(String(preset.lng));
  };

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handleAddImage = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
      toast.error("Please enter a valid http/https image URL.");
      return;
    }
    if (imageUrls.includes(trimmed)) {
      toast.info("This photo is already added.");
      return;
    }
    setImageUrls((prev) => [...prev, trimmed]);
    setNewImageUrl("");
  };

  const handleUseSamples = () => {
    setImageUrls((prev) => {
      const merged = [...prev];
      for (const url of SAMPLE_PHOTOS) {
        if (!merged.includes(url)) merged.push(url);
      }
      return merged.slice(0, 8);
    });
    toast.success("Sample high-res photos added!");
  };

  const setAsCover = (idx: number) => {
    setImageUrls((prev) => {
      const target = prev[idx];
      return [target, ...prev.filter((_, i) => i !== idx)];
    });
  };

  const removeImage = (idx: number) => {
    setImageUrls((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (imageUrls.length === 0) {
      toast.error("Please add at least one photo URL (or click Use sample photos).");
      return;
    }

    const latNum = Number(latitude);
    const lngNum = Number(longitude);
    const priceNum = Number(pricePerNight);
    const cleanNum = Number(cleaningFee);
    const guestsNum = Number(maxGuests);
    const bedroomsNum = Number(bedrooms);
    const bedsNum = Number(beds);
    const bathsNum = Number(bathrooms);

    if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) {
      toast.error("Latitude and Longitude must be valid numbers.");
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < 500) {
      toast.error("Nightly price must be at least ₹500.");
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      category,
      property_type: propertyType,
      city: city.trim(),
      state: stateName.trim(),
      country: country.trim() || "India",
      address: address.trim(),
      latitude: latNum,
      longitude: lngNum,
      price_per_night: Math.round(priceNum),
      cleaning_fee: Math.max(0, Math.round(cleanNum || 0)),
      max_guests: Math.max(1, Math.round(guestsNum || 1)),
      bedrooms: Math.max(0, Math.round(bedroomsNum || 0)),
      beds: Math.max(1, Math.round(bedsNum || 1)),
      bathrooms: Math.max(0.5, bathsNum || 1),
      amenities,
      image_urls: imageUrls,
      is_active: true,
    };

    setSubmitting(true);
    try {
      if (isEditing && initialListing) {
        await api.listings.update(initialListing.id, payload);
        toast.success("Listing updated successfully!");
      } else {
        await api.listings.create(payload);
        toast.success("New listing published on Airbnb India!");
      }
      await onSaved();
      onClose();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save listing"
      );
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
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EBEBEB] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close listing form"
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F7F7F7]"
          >
            <X className="h-4 w-4 text-[#222222]" />
          </button>
          <h2 className="text-base font-bold text-[#222222]">
            {isEditing ? "Edit listing" : "Create a new listing"}
          </h2>
          <div className="w-8" />
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-6 overflow-y-auto p-6"
        >
          {/* Basic Details */}
          <section className="space-y-4">
            <h3 className="text-base font-bold text-[#222222]">
              1. Basic details
            </h3>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#222222]">
                Property Title *
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Bougainvillea Courtyard Villa in Assagao"
                className="w-full rounded-xl border border-[#B0B0B0] px-3.5 py-2.5 text-sm text-[#222222] outline-none focus:border-[#222222]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#222222]">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#B0B0B0] bg-white px-3.5 py-2.5 text-sm text-[#222222] outline-none focus:border-[#222222]"
                >
                  {FORM_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#222222]">
                  Property Type *
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full rounded-xl border border-[#B0B0B0] bg-white px-3.5 py-2.5 text-sm text-[#222222] outline-none focus:border-[#222222]"
                >
                  {PROPERTY_TYPES.map((pt) => (
                    <option key={pt} value={pt}>
                      {pt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#222222]">
                Description *
              </label>
              <textarea
                rows={3}
                required
                minLength={10}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the architecture, surroundings, views, and what makes your stay special..."
                className="w-full rounded-xl border border-[#B0B0B0] px-3.5 py-2.5 text-sm text-[#222222] outline-none focus:border-[#222222]"
              />
            </div>
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* Location */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-base font-bold text-[#222222]">
                <MapPin className="h-4 w-4 text-[#FF385C]" />
                2. Location & coordinates
              </h3>
              <span className="text-xs text-[#717171]">
                Quick-fill coordinates by city:
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {INDIAN_CITY_PRESETS.map((preset) => (
                <button
                  key={preset.city}
                  type="button"
                  onClick={() => applyCityPreset(preset)}
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                    city.toLowerCase() === preset.city.toLowerCase()
                      ? "border-[#222222] bg-[#222222] text-white"
                      : "border-[#DDDDDD] bg-[#F7F7F7] text-[#222222] hover:border-[#222222]"
                  }`}
                >
                  {preset.city}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#222222]">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-[#B0B0B0] px-3.5 py-2.5 text-sm outline-none focus:border-[#222222]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#222222]">
                  State *
                </label>
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full rounded-xl border border-[#B0B0B0] px-3.5 py-2.5 text-sm outline-none focus:border-[#222222]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#222222]">
                  Country *
                </label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-xl border border-[#B0B0B0] px-3.5 py-2.5 text-sm outline-none focus:border-[#222222]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <label className="mb-1 block text-xs font-semibold text-[#222222]">
                  Latitude *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  className="w-full rounded-xl border border-[#B0B0B0] px-3.5 py-2.5 text-sm outline-none focus:border-[#222222]"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="mb-1 block text-xs font-semibold text-[#222222]">
                  Longitude *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  className="w-full rounded-xl border border-[#B0B0B0] px-3.5 py-2.5 text-sm outline-none focus:border-[#222222]"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="mb-1 block text-xs font-semibold text-[#222222]">
                  Street / Neighbourhood *
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Lane 4, Assagao"
                  className="w-full rounded-xl border border-[#B0B0B0] px-3.5 py-2.5 text-sm outline-none focus:border-[#222222]"
                />
              </div>
            </div>
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* Pricing & Capacity */}
          <section className="space-y-4">
            <h3 className="text-base font-bold text-[#222222]">
              3. Pricing & capacity
            </h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#222222]">
                  Price / night (₹) *
                </label>
                <input
                  type="number"
                  min={500}
                  max={500000}
                  required
                  value={pricePerNight}
                  onChange={(e) => setPricePerNight(e.target.value)}
                  className="w-full rounded-xl border border-[#B0B0B0] px-3.5 py-2.5 text-sm outline-none focus:border-[#222222]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#222222]">
                  Cleaning fee (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100000}
                  value={cleaningFee}
                  onChange={(e) => setCleaningFee(e.target.value)}
                  className="w-full rounded-xl border border-[#B0B0B0] px-3.5 py-2.5 text-sm outline-none focus:border-[#222222]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#222222]">
                  Max guests *
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  required
                  value={maxGuests}
                  onChange={(e) => setMaxGuests(e.target.value)}
                  className="w-full rounded-xl border border-[#B0B0B0] px-3.5 py-2.5 text-sm outline-none focus:border-[#222222]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#222222]">
                  Bedrooms *
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  required
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="w-full rounded-xl border border-[#B0B0B0] px-3.5 py-2.5 text-sm outline-none focus:border-[#222222]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#222222]">
                  Beds *
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  required
                  value={beds}
                  onChange={(e) => setBeds(e.target.value)}
                  className="w-full rounded-xl border border-[#B0B0B0] px-3.5 py-2.5 text-sm outline-none focus:border-[#222222]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#222222]">
                  Bathrooms *
                </label>
                <input
                  type="number"
                  min={0.5}
                  max={30}
                  step={0.5}
                  required
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  className="w-full rounded-xl border border-[#B0B0B0] px-3.5 py-2.5 text-sm outline-none focus:border-[#222222]"
                />
              </div>
            </div>
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* Amenities */}
          <section className="space-y-3">
            <h3 className="text-base font-bold text-[#222222]">4. Amenities</h3>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {FORM_AMENITIES.map((item) => {
                const selected = amenities.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleAmenity(item)}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${
                      selected
                        ? "border-[#222222] bg-[#F7F7F7] font-semibold text-[#222222]"
                        : "border-[#DDDDDD] text-[#222222] hover:border-[#222222]"
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        selected
                          ? "border-[#222222] bg-[#222222] text-white"
                          : "border-[#B0B0B0] bg-white"
                      }`}
                    >
                      {selected && <Check className="h-3 w-3 stroke-[2.5]" />}
                    </span>
                    <span className="truncate">{item}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* Photos */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-1.5 text-base font-bold text-[#222222]">
                  <ImagePlus className="h-4 w-4 text-[#FF385C]" />
                  5. Photos (Live preview)
                </h3>
                <p className="text-xs text-[#717171]">
                  Add high-resolution image URLs. The first image acts as the
                  cover photo.
                </p>
              </div>
              <button
                type="button"
                onClick={handleUseSamples}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-1.5 text-xs font-semibold text-[#222222] transition hover:border-[#222222]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#FF385C]" />
                Use sample photos
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddImage();
                  }
                }}
                placeholder="https://images.unsplash.com/photo-..."
                className="flex-1 rounded-xl border border-[#B0B0B0] px-3.5 py-2.5 text-sm outline-none focus:border-[#222222]"
              />
              <button
                type="button"
                onClick={handleAddImage}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#222222] px-4 py-2.5 text-sm font-semibold text-white hover:bg-black"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>

            {imageUrls.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {imageUrls.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#DDDDDD] bg-[#F7F7F7]"
                  >
                    <img
                      src={url}
                      alt={`Preview ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    {idx === 0 ? (
                      <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#222222] shadow">
                        <Star className="h-3 w-3 fill-[#FF385C] text-[#FF385C]" />
                        Cover
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAsCover(idx)}
                        className="absolute left-2 top-2 rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-semibold text-white opacity-0 transition group-hover:opacity-100"
                      >
                        Set cover
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      aria-label="Remove photo"
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#B91C1C] shadow transition hover:bg-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Footer Submit */}
          <div className="flex items-center justify-end gap-3 border-t border-[#EBEBEB] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#DDDDDD] px-5 py-2.5 text-sm font-semibold text-[#222222] hover:border-[#222222]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#FF385C] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#E31C5F] disabled:opacity-60"
            >
              {submitting
                ? "Saving..."
                : isEditing
                ? "Save changes"
                : "Publish listing"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
