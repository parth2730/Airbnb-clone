"use client";

import React from "react";
import { MessageSquareText, ShieldCheck, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function ComingSoonModal() {
  const { comingSoonTopic, closeComingSoon } = useAuth();
  if (!comingSoonTopic) return null;

  const isMessages = comingSoonTopic === "messages";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={closeComingSoon}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center rounded-full bg-[#FFF0F3] px-3 py-1 text-xs font-semibold text-[#FF385C]">
            Coming Soon
          </span>
          <button
            type="button"
            onClick={closeComingSoon}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F7F7F7]"
          >
            <X className="h-4 w-4 text-[#222222]" />
          </button>
        </div>

        <div className="mt-4 flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F7F7F7] text-[#FF385C]">
            {isMessages ? (
              <MessageSquareText className="h-7 w-7" />
            ) : (
              <ShieldCheck className="h-7 w-7" />
            )}
          </div>
          <h3 className="mt-4 text-xl font-bold text-[#222222]">
            {isMessages ? "Guest & Host Messaging" : "Aadhaar & ID Verification"}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#717171]">
            {isMessages
              ? "Real-time threaded messaging with your host for check-in instructions, local tips, and special requests is coming in the next release."
              : "Instant government ID & DigiLocker verification for trusted stays across India is currently in beta and rolling out soon."}
          </p>
          <button
            type="button"
            onClick={closeComingSoon}
            className="mt-6 w-full rounded-lg bg-[#222222] py-2.5 text-sm font-semibold text-white transition hover:bg-black"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
