"use client";

import React, { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, LayoutGrid, X } from "lucide-react";
import { ListingImage } from "@/types";

interface ListingGalleryProps {
  title: string;
  images: ListingImage[];
}

export function ListingGallery({ title, images }: ListingGalleryProps) {
  const [mobileIndex, setMobileIndex] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const mobileTrackRef = useRef<HTMLDivElement>(null);

  const safeImages =
    images.length > 0
      ? images
      : [
          {
            id: 0,
            url: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
            display_order: 0,
            is_cover: true,
          },
        ];

  const heroImage = safeImages[0];
  const sideImages = safeImages.slice(1, 5);

  const handleMobileScroll = () => {
    const el = mobileTrackRef.current;
    if (!el || el.clientWidth === 0) return;
    const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
    if (nextIdx !== mobileIndex && nextIdx >= 0 && nextIdx < safeImages.length) {
      setMobileIndex(nextIdx);
    }
  };

  const scrollToSlide = (targetIdx: number) => {
    const el = mobileTrackRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(safeImages.length - 1, targetIdx));
    el.scrollTo({
      left: clamped * el.clientWidth,
      behavior: "smooth",
    });
    setMobileIndex(clamped);
  };

  return (
    <>
      {/* Desktop 5-Photo Mosaic Grid */}
      <div className="relative hidden md:block">
        <div
          className={`grid gap-2 overflow-hidden rounded-2xl ${
            sideImages.length >= 4
              ? "h-[420px] grid-cols-4 grid-rows-2 lg:h-[480px]"
              : sideImages.length >= 2
              ? "h-[400px] grid-cols-3 grid-rows-2"
              : sideImages.length === 1
              ? "h-[400px] grid-cols-2 grid-rows-1"
              : "h-[420px] grid-cols-1"
          }`}
        >
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className={`group relative overflow-hidden bg-[#F7F7F7] ${
              sideImages.length >= 4
                ? "col-span-2 row-span-2"
                : sideImages.length >= 2
                ? "col-span-2 row-span-2"
                : "col-span-1 row-span-1"
            }`}
          >
            <img
              src={heroImage.url}
              alt={`${title} photo 1`}
              className="h-full w-full object-cover transition duration-300 group-hover:brightness-90"
            />
          </button>

          {sideImages.map((img, idx) => (
            <button
              key={img.id || idx}
              type="button"
              onClick={() => setModalOpen(true)}
              className={`group relative overflow-hidden bg-[#F7F7F7] ${
                sideImages.length === 3 && idx === 2 ? "col-span-2" : ""
              }`}
            >
              <img
                src={img.url}
                alt={`${title} photo ${idx + 2}`}
                className="h-full w-full object-cover transition duration-300 group-hover:brightness-90"
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="absolute bottom-4 right-4 flex items-center gap-2 rounded-lg border border-[#222222] bg-white px-4 py-2 text-sm font-semibold text-[#222222] shadow-sm transition hover:bg-[#F7F7F7]"
        >
          <LayoutGrid className="h-4 w-4" />
          Show all photos
        </button>
      </div>

      {/* Mobile Native Touch-Swipe Carousel */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#F7F7F7] md:hidden">
        <div
          ref={mobileTrackRef}
          onScroll={handleMobileScroll}
          className="no-scrollbar flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain touch-pan-x"
        >
          {safeImages.map((img, idx) => (
            <div
              key={img.id || idx}
              onClick={() => setModalOpen(true)}
              className="h-full w-full shrink-0 snap-center snap-always"
            >
              <img
                src={img.url}
                alt={`${title} photo ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>

        {safeImages.length > 1 && (
          <>
            {mobileIndex > 0 && (
              <button
                type="button"
                onClick={() => scrollToSlide(mobileIndex - 1)}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#222222] shadow"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
            {mobileIndex < safeImages.length - 1 && (
              <button
                type="button"
                onClick={() => scrollToSlide(mobileIndex + 1)}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#222222] shadow"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </>
        )}

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="absolute bottom-3 right-3 rounded-lg bg-black/70 px-3 py-1 text-xs font-semibold text-white"
        >
          {mobileIndex + 1} / {safeImages.length}
        </button>
      </div>

      {/* Fullscreen Photo Gallery Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white">
          <div className="flex items-center justify-between border-b border-[#EBEBEB] px-4 py-3 sm:px-8">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold text-[#222222] hover:bg-[#F7F7F7]"
            >
              <X className="h-4 w-4" />
              Close
            </button>
            <span className="truncate text-sm font-semibold text-[#222222]">
              {title} ({safeImages.length} photos)
            </span>
            <div className="w-16" />
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-8">
            <div className="mx-auto max-w-4xl space-y-4">
              {safeImages.map((img, idx) => (
                <div
                  key={img.id || idx}
                  className="overflow-hidden rounded-xl bg-[#F7F7F7]"
                >
                  <img
                    src={img.url}
                    alt={`${title} gallery ${idx + 1}`}
                    className="max-h-[75vh] w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}