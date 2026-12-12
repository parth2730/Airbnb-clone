"use client";

import React, { useState } from "react";
import { ShieldCheck, Sparkles, UserCheck, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export function AuthModal() {
  const { authModalMode, closeAuthModal, openAuthModal, login, register, switchDemoAccount } =
    useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"guest" | "host">("guest");
  const [submitting, setSubmitting] = useState(false);

  if (!authModalMode) return null;

  const isRegister = authModalMode === "register";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isRegister) {
        await register({ name, email, password, role });
      } else {
        await login(email, password);
      }
      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async (demoRole: "guest" | "host") => {
    setSubmitting(true);
    try {
      await switchDemoAccount(demoRole);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to switch demo account");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={closeAuthModal}
    >
      <div
        className="relative w-full max-w-[480px] overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EBEBEB] px-6 py-4">
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#222222] transition hover:bg-[#F7F7F7]"
          >
            <X className="h-4 w-4" />
          </button>
          <h2 className="text-base font-bold text-[#222222]">
            {isRegister ? "Sign up for Airbnb India" : "Log in to Airbnb India"}
          </h2>
          <div className="w-8" />
        </div>

        <div className="max-h-[82vh] overflow-y-auto p-6">
          <h3 className="mb-1 text-xl font-semibold text-[#222222]">
            Welcome to Airbnb
          </h3>
          <p className="mb-5 text-sm text-[#717171]">
            {isRegister
              ? "Create your account to book curated stays or host your space."
              : "Sign in to manage trips, wishlists, and reservations."}
          </p>

          {/* 1-Click Demo Evaluator Access */}
          <div className="mb-6 rounded-xl border border-[#EBEBEB] bg-[#F7F7F7] p-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#222222]">
              <Sparkles className="h-3.5 w-3.5 text-[#FF385C]" />
              Quick Demo Access (1-Click)
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleDemo("guest")}
                className="flex items-center justify-center gap-2 rounded-lg border border-[#DDDDDD] bg-white px-3 py-2.5 text-sm font-semibold text-[#222222] transition hover:border-[#222222] disabled:opacity-50"
              >
                <UserCheck className="h-4 w-4 text-[#FF385C]" />
                Demo Guest
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleDemo("host")}
                className="flex items-center justify-center gap-2 rounded-lg border border-[#DDDDDD] bg-white px-3 py-2.5 text-sm font-semibold text-[#222222] transition hover:border-[#222222] disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4 text-[#FF385C]" />
                Demo Host
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isRegister && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#222222]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rohan Kulkarni"
                  className="w-full rounded-lg border border-[#B0B0B0] px-3.5 py-2.5 text-sm text-[#222222] outline-none transition focus:border-[#222222] focus:ring-1 focus:ring-[#222222]"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#222222]">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-[#B0B0B0] px-3.5 py-2.5 text-sm text-[#222222] outline-none transition focus:border-[#222222] focus:ring-1 focus:ring-[#222222]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#222222]">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-lg border border-[#B0B0B0] px-3.5 py-2.5 text-sm text-[#222222] outline-none transition focus:border-[#222222] focus:ring-1 focus:ring-[#222222]"
              />
            </div>

            {isRegister && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#222222]">
                  Account Type
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRole("guest")}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                      role === "guest"
                        ? "border-[#222222] bg-[#F7F7F7] font-semibold text-[#222222]"
                        : "border-[#DDDDDD] text-[#717171] hover:border-[#222222]"
                    }`}
                  >
                    Travel & Book (Guest)
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("host")}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                      role === "host"
                        ? "border-[#222222] bg-[#F7F7F7] font-semibold text-[#222222]"
                        : "border-[#DDDDDD] text-[#717171] hover:border-[#222222]"
                    }`}
                  >
                    List Properties (Host)
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-lg bg-[#FF385C] py-3 text-sm font-semibold text-white transition hover:bg-[#E31C5F] disabled:opacity-60"
            >
              {submitting
                ? "Please wait..."
                : isRegister
                ? "Agree and continue"
                : "Continue"}
            </button>
          </form>

          <div className="mt-5 border-t border-[#EBEBEB] pt-4 text-center text-sm text-[#717171]">
            {isRegister ? (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="font-semibold text-[#222222] underline"
                >
                  Log in
                </button>
              </>
            ) : (
              <>
                New to Airbnb India?{" "}
                <button
                  type="button"
                  onClick={() => openAuthModal("register")}
                  className="font-semibold text-[#222222] underline"
                >
                  Sign up
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
