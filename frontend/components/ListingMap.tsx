"use client";

import dynamic from "next/dynamic";

const ListingMapInner = dynamic(() => import("@/components/ListingMapInner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[360px] w-full items-center justify-center rounded-2xl border border-[#DDDDDD] bg-[#F7F7F7] text-sm text-[#717171]">
      Loading neighbourhood map...
    </div>
  ),
});

interface ListingMapProps {
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  country: string;
}

export function ListingMap(props: ListingMapProps) {
  return <ListingMapInner {...props} />;
}
