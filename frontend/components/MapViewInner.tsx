"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { Star } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { ListingCard } from "@/types";

interface MapViewInnerProps {
  listings: ListingCard[];
  heightClass?: string;
}

function FitBounds({ listings }: { listings: ListingCard[] }) {
  const map = useMap();

  useEffect(() => {
    if (listings.length === 0) {
      map.setView([20.5937, 78.9629], 5);
      return;
    }
    if (listings.length === 1) {
      map.setView([listings[0].latitude, listings[0].longitude], 11);
      return;
    }
    const bounds = L.latLngBounds(
      listings.map((item) => [item.latitude, item.longitude] as [number, number])
    );
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
  }, [listings, map]);

  return null;
}

export default function MapViewInner({
  listings,
  heightClass = "h-[calc(100vh-200px)] min-h-[520px]",
}: MapViewInnerProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const markers = useMemo(() => {
    return listings.map((listing) => {
      const isSelected = selectedId === listing.id;
      const priceText = formatINR(listing.price_per_night);
      const icon = L.divIcon({
        className: "airbnb-price-marker",
        iconSize: [78, 30],
        iconAnchor: [39, 15],
        html: `<div style="
          display:inline-flex;
          align-items:center;
          justify-content:center;
          padding:5px 11px;
          border-radius:9999px;
          font-weight:700;
          font-size:13px;
          white-space:nowrap;
          box-shadow:0 3px 10px rgba(0,0,0,0.22);
          border:1px solid ${isSelected ? "#222222" : "rgba(0,0,0,0.12)"};
          background:${isSelected ? "#222222" : "#FFFFFF"};
          color:${isSelected ? "#FFFFFF" : "#222222"};
          transform:${isSelected ? "scale(1.08)" : "scale(1)"};
          transition:all 150ms ease;
          cursor:pointer;
        ">${priceText}</div>`,
      });
      return { listing, icon };
    });
  }, [listings, selectedId]);

  return (
    <div
      className={`relative ${heightClass} w-full overflow-hidden rounded-2xl border border-[#DDDDDD] shadow-sm`}
    >
      <MapContainer
        center={[20.5937, 78.9629]}
        zoom={5}
        scrollWheelZoom={true}
        className="h-full w-full z-10"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds listings={listings} />

        {markers.map(({ listing, icon }) => {
          const cover =
            listing.images?.[0]?.url ||
            "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80";

          return (
            <Marker
              key={listing.id}
              position={[listing.latitude, listing.longitude]}
              icon={icon}
              eventHandlers={{
                click: () => setSelectedId(listing.id),
              }}
            >
              <Popup closeButton={true} minWidth={280}>
                <Link href={`/listings/${listing.id}`} className="block bg-white">
                  <div className="relative h-40 w-full overflow-hidden bg-[#F7F7F7]">
                    <img
                      src={cover}
                      alt={listing.title}
                      className="h-full w-full object-cover"
                    />
                    {listing.is_guest_favourite && (
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#222222] shadow-sm">
                        Guest favourite
                      </span>
                    )}
                  </div>
                  <div className="p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-[#222222]">
                        {listing.city}, {listing.state}
                      </span>
                      <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-[#222222]">
                        <Star className="h-3.5 w-3.5 fill-[#222222] text-[#222222]" />
                        {listing.average_rating !== null
                          ? listing.average_rating.toFixed(2)
                          : "New"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#717171]">
                      {listing.title}
                    </p>
                    <p className="mt-2 text-sm text-[#222222]">
                      <span className="font-bold">
                        {formatINR(listing.price_per_night)}
                      </span>{" "}
                      <span className="text-[#717171]">night</span>
                    </p>
                  </div>
                </Link>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
