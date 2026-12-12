"use client";

import React, { useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Flower2,
  Gem,
  Home,
  Landmark,
  Mountain,
  SlidersHorizontal,
  Tractor,
  Trees,
  Umbrella,
  Waves,
} from "lucide-react";
import { CATEGORIES } from "@/lib/utils";

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  All: Compass,
  Beachfront: Umbrella,
  Cabins: Home,
  "Amazing pools": Waves,
  Farms: Tractor,
  Treehouses: Trees,
  Luxe: Gem,
  Countryside: Flower2,
  Heritage: Landmark,
  Mountains: Mountain,
};

interface CategoryBarProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  activeFilterCount: number;
  onOpenFilters: () => void;
}

export function CategoryBar({
  selectedCategory,
  onSelectCategory,
  activeFilterCount,
  onOpenFilters,
}: CategoryBarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (delta: number) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <div className="border-b border-[#EBEBEB] bg-white">
      <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-10">
        {/* Scroll Left */}
        <button
          type="button"
          onClick={() => scrollByAmount(-260)}
          aria-label="Scroll categories left"
          className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DDDDDD] bg-white text-[#222222] shadow-sm transition hover:scale-105 hover:shadow md:flex"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {/* Scrollable Category Icons */}
        <div
          ref={scrollRef}
          className="no-scrollbar flex flex-1 items-center gap-7 overflow-x-auto scroll-smooth"
        >
          {CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category] || Compass;
            const isActive =
              (selectedCategory || "All").toLowerCase() === category.toLowerCase();

            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                className={`group flex shrink-0 flex-col items-center gap-1.5 border-b-2 pb-2 pt-1 transition ${
                  isActive
                    ? "border-[#222222] text-[#222222]"
                    : "border-transparent text-[#717171] hover:border-[#DDDDDD] hover:text-[#222222]"
                }`}
              >
                <Icon
                  className={`h-6 w-6 stroke-[1.75] transition ${
                    isActive
                      ? "text-[#222222]"
                      : "text-[#717171] group-hover:text-[#222222]"
                  }`}
                />
                <span className="whitespace-nowrap text-xs font-semibold">
                  {category}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scroll Right */}
        <button
          type="button"
          onClick={() => scrollByAmount(260)}
          aria-label="Scroll categories right"
          className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DDDDDD] bg-white text-[#222222] shadow-sm transition hover:scale-105 hover:shadow md:flex"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        {/* Filters Button */}
        <button
          type="button"
          onClick={onOpenFilters}
          className={`relative flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
            activeFilterCount > 0
              ? "border-[#222222] bg-[#F7F7F7] text-[#222222]"
              : "border-[#DDDDDD] bg-white text-[#222222] hover:border-[#222222]"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FF385C] text-[11px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
