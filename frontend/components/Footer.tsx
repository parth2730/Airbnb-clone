"use client";

import React from "react";
import Link from "next/link";
import { Globe } from "lucide-react";
import { toast } from "sonner";

interface FooterLinkItem {
  label: string;
  href?: string;
}

const FOOTER_COLUMNS: Array<{ title: string; links: FooterLinkItem[] }> = [
  {
    title: "Support",
    links: [
      { label: "Help Centre" },
      { label: "Get help with a safety issue" },
      { label: "AirCover" },
      { label: "Anti-discrimination" },
      { label: "Disability support" },
      { label: "Cancellation options", href: "/trips" },
      { label: "Report neighbourhood concern" },
    ],
  },
  {
    title: "Hosting",
    links: [
      { label: "Airbnb your home", href: "/host" },
      { label: "Airbnb your hotel", href: "/host" },
      { label: "Airbnb your experience", href: "/?tab=experiences" },
      { label: "Airbnb your service", href: "/?tab=services" },
      { label: "AirCover for Hosts" },
      { label: "Hosting resources" },
      { label: "Community Centre" },
      { label: "Hosting responsibly" },
      { label: "Join a free hosting class" },
      { label: "Find a co-host" },
      { label: "Refer a host" },
    ],
  },
  {
    title: "Airbnb",
    links: [
      { label: "2026 Summer Release" },
      { label: "Newsroom" },
      { label: "Careers" },
      { label: "Investors" },
      { label: "Refer a friend to try experiences", href: "/?tab=experiences" },
      { label: "Refer a friend to try services", href: "/?tab=services" },
      { label: "Airbnb.org emergency stays" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-[#EBEBEB] bg-[#F7F7F7] text-[#222222]">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        {/* 3-Column Links Grid */}
        <div className="grid grid-cols-1 gap-8 border-b border-[#DDDDDD] pb-10 sm:grid-cols-3">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-semibold text-[#222222]">
                {column.title}
              </h3>
              <ul className="mt-3.5 space-y-3">
                {column.links.map((item) => (
                  <li key={item.label}>
                    {item.href ? (
                      <Link
                        href={item.href}
                        className="text-sm text-[#222222] hover:underline"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          toast.info(`${item.label} — Demo informational page`)
                        }
                        className="text-left text-sm text-[#222222] hover:underline"
                      >
                        {item.label}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Legal & Locale Row */}
        <div className="flex flex-col-reverse items-start justify-between gap-4 pt-6 text-sm text-[#222222] sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm">
            <span>© 2026 Airbnb, Inc.</span>
            <span>·</span>
            <button
              type="button"
              onClick={() => toast.info("Privacy Policy — Demo placeholder")}
              className="hover:underline"
            >
              Privacy
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => toast.info("Terms of Service — Demo placeholder")}
              className="hover:underline"
            >
              Terms
            </button>
            <span>·</span>
            <Link href="/" className="hover:underline">
              Sitemap
            </Link>
            <span>·</span>
            <button
              type="button"
              onClick={() => toast.info("Airbnb India Pvt. Ltd. — Demo clone")}
              className="hover:underline"
            >
              Company details
            </button>
          </div>

          <div className="flex items-center gap-5 text-sm font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-4 w-4" />
              English (IN)
            </span>
            <span>₹ INR</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
