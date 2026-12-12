"use client";

import dynamic from "next/dynamic";
import { ListingCard } from "@/types";

const MapViewInner = dynamic(() => import("@/components/MapViewInner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[calc(100vh-200px)] min-h-[520px] w-full items-center justify-center rounded-2xl border border-[#DDDDDD] bg-[#F7F7F7]">
      <div className="text-sm font-medium text-[#717171]">
        Loading interactive map...
      </div>
    </div>
  ),
});

export function MapView({
  listings,
  heightClass,
}: {
  listings: ListingCard[];
  heightClass?: string;
}) {
  return <MapViewInner listings={listings} heightClass={heightClass} />;
}
