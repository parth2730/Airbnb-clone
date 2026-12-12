"use client";

import React, { useMemo } from "react";
import L from "leaflet";
import { Circle, MapContainer, Marker, Popup, TileLayer } from "react-leaflet";

interface ListingMapInnerProps {
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  country: string;
}

export default function ListingMapInner({
  latitude,
  longitude,
  city,
  state,
  country,
}: ListingMapInnerProps) {
  const homeIcon = useMemo(
    () =>
      L.divIcon({
        className: "airbnb-price-marker",
        iconSize: [44, 44],
        iconAnchor: [22, 22],
        html: `<div style="
          width:44px;
          height:44px;
          border-radius:9999px;
          background:#FF385C;
          border:3px solid #FFFFFF;
          box-shadow:0 4px 14px rgba(0,0,0,0.28);
          display:flex;
          align-items:center;
          justify-content:center;
          color:#FFFFFF;
        ">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
        </div>`,
      }),
    []
  );

  return (
    <div className="h-[360px] w-full overflow-hidden rounded-2xl border border-[#DDDDDD]">
      <MapContainer
        center={[latitude, longitude]}
        zoom={13}
        scrollWheelZoom={false}
        className="z-10 h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Circle
          center={[latitude, longitude]}
          radius={900}
          pathOptions={{
            color: "#FF385C",
            fillColor: "#FF385C",
            fillOpacity: 0.14,
            weight: 1.5,
          }}
        />
        <Marker position={[latitude, longitude]} icon={homeIcon}>
          <Popup>
            <div className="p-3 text-center">
              <p className="text-sm font-bold text-[#222222]">
                {city}, {state}
              </p>
              <p className="mt-0.5 text-xs text-[#717171]">
                {country} · Exact location provided after booking
              </p>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
