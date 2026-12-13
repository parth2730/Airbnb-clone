"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { DayPicker, DateRange } from "react-day-picker";
import {
  Compass,
  Heart,
  Home,
  Landmark,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Minus,
  Moon,
  Mountain,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Trees,
  Umbrella,
  User as UserIcon,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  AllGlobeIcon,
  ExperiencesBalloonIcon,
  HomesHouseIcon,
  ServicesBellIcon,
} from "@/components/NavModeIcons";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

interface SuggestedDest {
  city: string;
  subtitle: string;
  query: string;
  bg: string;
  color: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const SUGGESTED_DESTINATIONS: SuggestedDest[] = [
  {
    city: "Goa, India",
    subtitle: "For beach villas & coastal sunsets",
    query: "Goa",
    bg: "bg-[#E0F2FE]",
    color: "text-[#0284C7]",
    Icon: Umbrella,
  },
  {
    city: "Manali, Himachal Pradesh",
    subtitle: "For alpine cabins & mountain views",
    query: "Manali",
    bg: "bg-[#ECFDF5]",
    color: "text-[#059669]",
    Icon: Mountain,
  },
  {
    city: "Udaipur, Rajasthan",
    subtitle: "For lakefront heritage havelis",
    query: "Udaipur",
    bg: "bg-[#FEF3C7]",
    color: "text-[#D97706]",
    Icon: Landmark,
  },
  {
    city: "Jaipur, Rajasthan",
    subtitle: "For Pink City courtyard pools",
    query: "Jaipur",
    bg: "bg-[#FFE4E6]",
    color: "text-[#E11D48]",
    Icon: Landmark,
  },
  {
    city: "Coorg, Karnataka",
    subtitle: "For misty coffee estate bungalows",
    query: "Coorg",
    bg: "bg-[#DCFCE7]",
    color: "text-[#15803D]",
    Icon: Trees,
  },
  {
    city: "Rishikesh, Uttarakhand",
    subtitle: "For Ganga cliffside retreats",
    query: "Rishikesh",
    bg: "bg-[#E0E7FF]",
    color: "text-[#4338CA]",
    Icon: Compass,
  },
  {
    city: "Alibaug, Maharashtra",
    subtitle: "Quick getaway from Mumbai",
    query: "Alibaug",
    bg: "bg-[#FCE7F3]",
    color: "text-[#BE185D]",
    Icon: Home,
  },
  {
    city: "Munnar, Kerala",
    subtitle: "Tea gardens & bamboo treehouses",
    query: "Munnar",
    bg: "bg-[#ECFCCB]",
    color: "text-[#4D7C0F]",
    Icon: Trees,
  },
];

const FLEX_CHIPS = [
  "Exact dates",
  "± 1 day",
  "± 2 days",
  "± 3 days",
  "± 7 days",
  "± 14 days",
] as const;

type NavTab = "all" | "homes" | "experiences" | "services";
type ActiveSegment = "where" | "when" | "who" | null;

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const {
    user,
    openAuthModal,
    openComingSoon,
    switchDemoAccount,
    becomeHost,
    becomeGuest,
    logout,
  } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSegment, setActiveSegment] = useState<ActiveSegment>(null);
  const [compactExpanded, setCompactExpanded] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const [locationInput, setLocationInput] = useState(
    searchParams.get("search") || ""
  );
  const [dateRange, setDateRange] = useState<DateRange | undefined>(() => {
    const ci = searchParams.get("check_in");
    const co = searchParams.get("check_out");
    if (ci && co) {
      return {
        from: new Date(ci + "T00:00:00"),
        to: new Date(co + "T00:00:00"),
      };
    }
    return undefined;
  });
  const [dateMode, setDateMode] = useState<"dates" | "flexible">("dates");
  const [flexChip, setFlexChip] = useState<string>("Exact dates");
  const [flexLength, setFlexLength] = useState<"Weekend" | "Week" | "Month">("Weekend");

  const [adults, setAdults] = useState<number>(() => {
    const g = Number(searchParams.get("guests") || "0");
    return Number.isFinite(g) && g > 0 ? g : 0;
  });
  const [childrenCount, setChildrenCount] = useState(0);
  const [infants, setInfants] = useState(0);
  const [pets, setPets] = useState(0);

  const menuRef = useRef<HTMLDivElement>(null);
  const searchBarContainerRef = useRef<HTMLDivElement>(null);
  const compactPillRef = useRef<HTMLButtonElement>(null);

  const isHomePage = pathname === "/";
  const isHostPage = pathname.startsWith("/host");
  const activeNavTab: NavTab = (searchParams.get("tab") as NavTab) || "all";

  const hasSearchQueryOrView =
    searchParams.get("view") === "split" ||
    Boolean(searchParams.get("search")) ||
    Boolean(searchParams.get("check_in")) ||
    Number(searchParams.get("guests") || "0") > 1;

  // Hysteresis scroll listener for airbnb.co.in header shrink-on-scroll
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled((prev) => {
        if (!prev && y > 56) return true;
        if (prev && y < 16) return false;
        return prev;
      });
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const showCompactHeader =
    !isHomePage || isScrolled || (hasSearchQueryOrView && !compactExpanded);

  const syncDraftFromUrl = () => {
    setLocationInput(searchParams.get("search") || "");
    const ci = searchParams.get("check_in");
    const co = searchParams.get("check_out");
    if (ci && co) {
      setDateRange({
        from: new Date(ci + "T00:00:00"),
        to: new Date(co + "T00:00:00"),
      });
    } else {
      setDateRange(undefined);
    }
    const g = Number(searchParams.get("guests") || "0");
    setAdults(Number.isFinite(g) && g > 0 ? g : 0);
    setChildrenCount(0);
    setInfants(0);
    setPets(0);
  };

  const openSegment = (seg: Exclude<ActiveSegment, null>) => {
    if (activeSegment === null) {
      syncDraftFromUrl();
    }
    setActiveSegment(seg);
  };

  const openFromCompactPill = () => {
    syncDraftFromUrl();
    setCompactExpanded(true);
    setActiveSegment("where");
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (menuRef.current && !menuRef.current.contains(target)) {
        setMenuOpen(false);
      }
      const inSearch =
        searchBarContainerRef.current?.contains(target) ||
        compactPillRef.current?.contains(target);
      if (!inSearch) {
        setActiveSegment(null);
        setCompactExpanded(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const totalGuests = adults + childrenCount;

  const applySearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams(
      pathname === "/" ? searchParams.toString() : ""
    );
    params.delete("tab");
    params.set("view", "split");

    if (locationInput.trim()) {
      params.set("search", locationInput.trim());
    } else {
      params.delete("search");
    }

    if (dateRange?.from && dateRange?.to && dateRange.to > dateRange.from) {
      params.set("check_in", format(dateRange.from, "yyyy-MM-dd"));
      params.set("check_out", format(dateRange.to, "yyyy-MM-dd"));
    } else {
      params.delete("check_in");
      params.delete("check_out");
    }

    if (totalGuests > 0) {
      params.set("guests", String(totalGuests));
    } else {
      params.delete("guests");
    }
    params.delete("page");

    router.push(`/?${params.toString()}`);
    setActiveSegment(null);
    setCompactExpanded(false);
  };

  const handleHostNav = async () => {
    setMenuOpen(false);
    if (!user) {
      openAuthModal("login");
      toast.info("Log in or click Demo Host to access your Host Dashboard");
      return;
    }
    if (user.role !== "host") {
      try {
        await becomeHost();
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Could not switch to host"
        );
        return;
      }
    }
    router.push("/host");
  };

  const handleGuestNav = async () => {
    setMenuOpen(false);
    if (user && user.role === "host") {
      try {
        await becomeGuest();
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Could not switch to travelling"
        );
        return;
      }
    }
    router.push("/");
  };

  const handleTabSelect = (tab: NavTab) => {
    setActiveSegment(null);
    setCompactExpanded(false);
    if (tab === "all" || tab === "homes") {
      const params = new URLSearchParams();
      if (tab === "homes") params.set("tab", "homes");
      const qs = params.toString();
      router.push(qs ? `/?${qs}` : "/");
      return;
    }
    router.push(`/?tab=${tab}`);
  };

  const urlSearch = searchParams.get("search") || "";
  const urlCheckIn = searchParams.get("check_in");
  const urlCheckOut = searchParams.get("check_out");
  const urlGuests = Number(searchParams.get("guests") || "0") || 0;

  const compactWhere = urlSearch.trim() || "Anywhere";
  const compactWhen =
    urlCheckIn && urlCheckOut
      ? `${format(new Date(urlCheckIn + "T00:00:00"), "d MMM")} – ${format(
          new Date(urlCheckOut + "T00:00:00"),
          "d MMM"
        )}`
      : "Anytime";
  const compactWho = urlGuests > 0 ? `${urlGuests} guests` : "Add guests";

  const draftWhenText =
    dateRange?.from && dateRange?.to
      ? `${format(dateRange.from, "d MMM")} – ${format(dateRange.to, "d MMM")}`
      : dateRange?.from
      ? `${format(dateRange.from, "d MMM")} – ?`
      : dateMode === "flexible"
      ? `Any ${flexLength.toLowerCase()}`
      : "Add dates";

  const draftWhoParts: string[] = [];
  if (totalGuests > 0) {
    draftWhoParts.push(`${totalGuests} ${totalGuests === 1 ? "guest" : "guests"}`);
  }
  if (infants > 0) {
    draftWhoParts.push(`${infants} ${infants === 1 ? "infant" : "infants"}`);
  }
  if (pets > 0) {
    draftWhoParts.push(`${pets} ${pets === 1 ? "pet" : "pets"}`);
  }
  const draftWhoText =
    draftWhoParts.length > 0 ? draftWhoParts.join(", ") : "Add guests";

  const filteredDestinations = SUGGESTED_DESTINATIONS.filter(
    (d) =>
      !locationInput.trim() ||
      d.city.toLowerCase().includes(locationInput.toLowerCase()) ||
      d.query.toLowerCase().includes(locationInput.toLowerCase())
  );

  const isAnySegmentOpen = activeSegment !== null;
  const showFullSearchRow =
    (isHomePage && !isScrolled && !hasSearchQueryOrView) || compactExpanded;

  return (
    <header
      className={`sticky top-0 z-40 border-b border-[#EBEBEB] transition-colors duration-300 ${
        showCompactHeader && !compactExpanded
          ? "bg-white shadow-[0_2px_12px_rgba(0,0,0,0.05)]"
          : "bg-gradient-to-b from-white via-white to-[#F7F7F7]"
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-6 lg:px-10">
        {/* Row 1: Logo + Morphing Center (Mode Tabs <-> Compact Search Pill) + Right Actions */}
        <div className="relative flex h-[68px] items-center justify-between gap-2 sm:h-[76px] sm:gap-3">
          {/* Left: Airbnb Coral Logo */}
          <Link
            href="/"
            onClick={() => {
              setActiveSegment(null);
              setCompactExpanded(false);
            }}
            className="z-10 flex shrink-0 items-center gap-2 text-[#FF385C] transition hover:opacity-90"
          >
            <svg
              viewBox="0 0 32 32"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="h-7 w-7 fill-current sm:h-8 sm:w-8"
            >
              <path d="M16 1c2.008 0 3.463.963 4.751 3.269l.533 1.025c1.954 3.83 6.114 12.54 7.1 14.836l.145.353c.667 1.591.91 2.472.96 3.396l.01.415.001.228c0 4.062-2.877 6.478-6.357 6.478-2.224 0-4.556-1.258-6.709-3.386l-.257-.26-.172-.179h-.011l-.176.185c-2.044 2.1-4.267 3.42-6.414 3.623l-.28.017-.267.007c-3.48 0-6.357-2.416-6.357-6.478 0-1.08.258-2.063.96-3.798l.25-.6c1.055-2.467 5.158-11.096 7.03-14.79l.544-1.057C12.537 1.963 13.992 1 16 1zm0 2c-1.239 0-2.165.588-3.175 2.426l-.525.995c-1.91 3.76-5.95 12.26-6.968 14.64l-.234.561c-.595 1.464-.798 2.22-.798 3.046 0 2.948 1.99 4.478 4.357 4.478 1.716 0 3.65-1.158 5.565-3.184l.615-.672a1.48 1.48 0 0 1 2.326 0l.615.672c1.915 2.026 3.849 3.184 5.565 3.184 2.367 0 4.357-1.53 4.357-4.478 0-.826-.203-1.582-.798-3.046l-.234-.561c-1.018-2.38-5.058-10.88-6.968-14.64l-.525-.995C18.165 3.588 17.239 3 16 3zm0 11.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />
            </svg>
            <span className="hidden text-[21px] font-bold tracking-tight sm:inline">
              airbnb
            </span>
          </Link>

          {/* Center Slot: Smoothly Morphs Mode Tabs <-> Compact Search Pill */}
          <div className="relative flex min-w-0 flex-1 items-center justify-center">
            {isHomePage && !compactExpanded && (
              <nav
                aria-label="Explore modes"
                className={`hidden items-center gap-6 transition-all duration-300 ease-out md:flex ${
                  showCompactHeader
                    ? "pointer-events-none -translate-y-4 scale-90 opacity-0"
                    : "translate-y-0 scale-100 opacity-100"
                }`}
              >
                {(
                  [
                    { id: "all", label: "All", Icon: AllGlobeIcon },
                    { id: "homes", label: "Homes", Icon: HomesHouseIcon },
                    {
                      id: "experiences",
                      label: "Experiences",
                      Icon: ExperiencesBalloonIcon,
                    },
                    { id: "services", label: "Services", Icon: ServicesBellIcon },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const isActive = activeNavTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleTabSelect(id)}
                      className={`group flex items-center gap-2 border-b-[2.5px] py-2 text-sm transition ${
                        isActive
                          ? "border-[#222222] font-semibold text-[#222222]"
                          : "border-transparent font-medium text-[#717171] hover:text-[#222222]"
                      }`}
                    >
                      <Icon className="h-9 w-9 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </nav>
            )}

            {/* Compact Search Pill */}
            <button
              ref={compactPillRef}
              type="button"
              onClick={openFromCompactPill}
              className={`flex min-w-0 w-full max-w-[230px] items-center justify-between rounded-full border border-[#DDDDDD] bg-white py-1 pl-3 pr-1 text-xs shadow-sm transition-all duration-300 ease-out hover:shadow-md sm:max-w-[390px] sm:py-1.5 sm:pr-1.5 sm:text-sm md:max-w-[430px] ${
                isHomePage ? "md:absolute md:left-1/2 md:-translate-x-1/2" : ""
              } ${
                showCompactHeader && !compactExpanded
                  ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                  : "pointer-events-none hidden translate-y-5 scale-110 opacity-0 md:flex"
              }`}
            >
              <span className="flex min-w-0 items-center gap-1.5 truncate font-semibold text-[#222222] sm:gap-2 sm:pl-1">
                <HomesHouseIcon className="hidden h-6 w-6 shrink-0 sm:block" />
                <span className="truncate">{compactWhere}</span>
              </span>
              <span className="mx-1.5 h-4 w-px shrink-0 bg-[#DDDDDD] sm:mx-2 sm:h-5" />
              <span className="hidden truncate font-semibold text-[#222222] sm:inline">
                {compactWhen}
              </span>
              <span className="hidden mx-2 h-5 w-px shrink-0 bg-[#DDDDDD] sm:inline" />
              <span className="min-w-0 truncate text-[#717171]">
                {compactWho}
              </span>
              <span className="ml-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FF385C] text-white sm:ml-2 sm:h-8 sm:w-8">
                <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
            </button>
          </div>

          {/* Right: Switch to travelling / Become a host + Theme Toggle + User Menu */}
          <div className="z-10 flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {isHostPage && user?.role === "host" ? (
              <button
                type="button"
                onClick={handleGuestNav}
                className="hidden rounded-full px-3.5 py-2 text-sm font-semibold text-[#222222] transition hover:bg-[#EBEBEB]/70 sm:inline-flex"
              >
                Switch to travelling
              </button>
            ) : (
              <button
                type="button"
                onClick={handleHostNav}
                className="hidden rounded-full px-3.5 py-2 text-sm font-semibold text-[#222222] transition hover:bg-[#EBEBEB]/70 md:inline-flex"
              >
                {user?.role === "host" ? "Switch to hosting" : "Become a host"}
              </button>
            )}

            {/* 1-Click Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
              title={
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DDDDDD] bg-white text-[#222222] transition hover:shadow-md sm:h-10 sm:w-10"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-[#222222]" />
              )}
            </button>

            <div ref={menuRef} className="relative flex items-center gap-2">
              {/* Mobile: Combined compact Menu + Avatar pill so it never overflows */}
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Open account menu"
                className="flex items-center gap-1.5 rounded-full border border-[#DDDDDD] bg-white py-1 pl-2.5 pr-1 text-[#222222] shadow-sm sm:hidden"
              >
                <Menu className="h-4 w-4" />
                {user?.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.name}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : user ? (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#222222] text-xs font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#717171] text-white">
                    <UserIcon className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>

              {/* Desktop: Separate Avatar + Hamburger circles matching airbnb.co.in */}
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Account profile"
                className="hidden h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-[#DDDDDD] bg-[#F2F2F2] text-sm font-bold text-[#222222] transition hover:shadow-md sm:flex"
              >
                {user?.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.name}
                    className="h-full w-full object-cover"
                  />
                ) : user ? (
                  <span className="flex h-full w-full items-center justify-center bg-[#222222] text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                ) : (
                  <UserIcon className="h-4 w-4 text-[#717171]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="User menu"
                className="hidden h-10 w-10 items-center justify-center rounded-full bg-[#EBEBEB]/80 text-[#222222] transition hover:bg-[#E2E2E2] sm:flex"
              >
                <Menu className="h-4 w-4" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-12 z-50 w-[min(18rem,calc(100vw-24px))] overflow-hidden rounded-2xl border border-[#EBEBEB] bg-white py-2 shadow-[0_8px_28px_rgba(0,0,0,0.14)]">
                  {user && (
                    <div className="border-b border-[#EBEBEB] px-4 py-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-bold text-[#222222]">
                          {user.name}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ${
                            user.role === "host"
                              ? "bg-[#FFF0F3] text-[#FF385C]"
                              : "bg-[#F7F7F7] text-[#717171]"
                          }`}
                        >
                          {user.is_superhost ? "Superhost" : user.role}
                        </span>
                      </div>
                      <p className="truncate text-xs text-[#717171]">
                        {user.email}
                      </p>
                    </div>
                  )}

                  {!user ? (
                    <div className="py-1">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          openAuthModal("register");
                        }}
                        className="flex w-full items-center px-4 py-2.5 text-left text-sm font-semibold text-[#222222] hover:bg-[#F7F7F7]"
                      >
                        Sign up
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          openAuthModal("login");
                        }}
                        className="flex w-full items-center px-4 py-2.5 text-left text-sm text-[#222222] hover:bg-[#F7F7F7]"
                      >
                        Log in
                      </button>
                      <div className="my-1.5 border-t border-[#EBEBEB]" />
                      <button
                        type="button"
                        onClick={handleHostNav}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-[#222222] hover:bg-[#F7F7F7]"
                      >
                        <Home className="h-4 w-4 text-[#717171]" />
                        Become a host
                      </button>
                    </div>
                  ) : (
                    <div className="py-1">
                      <Link
                        href="/trips"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#222222] hover:bg-[#F7F7F7]"
                      >
                        <Compass className="h-4 w-4 text-[#717171]" />
                        My Trips
                      </Link>
                      <Link
                        href="/wishlists"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#222222] hover:bg-[#F7F7F7]"
                      >
                        <Heart className="h-4 w-4 text-[#717171]" />
                        Wishlists
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          openComingSoon("messages");
                        }}
                        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-[#222222] hover:bg-[#F7F7F7]"
                      >
                        <span className="flex items-center gap-2.5">
                          <MessageSquare className="h-4 w-4 text-[#717171]" />
                          Messages
                        </span>
                        <span className="rounded bg-[#F7F7F7] px-1.5 py-0.5 text-[10px] font-medium text-[#717171]">
                          Soon
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          openComingSoon("verification");
                        }}
                        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-[#222222] hover:bg-[#F7F7F7]"
                      >
                        <span className="flex items-center gap-2.5">
                          <ShieldCheck className="h-4 w-4 text-[#717171]" />
                          Identity Verification
                        </span>
                        <span className="rounded bg-[#F7F7F7] px-1.5 py-0.5 text-[10px] font-medium text-[#717171]">
                          Soon
                        </span>
                      </button>
                      <div className="my-1.5 border-t border-[#EBEBEB]" />
                      <button
                        type="button"
                        onClick={handleHostNav}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-[#222222] hover:bg-[#F7F7F7]"
                      >
                        <Home className="h-4 w-4 text-[#717171]" />
                        {user.role === "host"
                          ? "Host Dashboard"
                          : "Become a host"}
                      </button>
                      {user.role === "host" && (
                        <button
                          type="button"
                          onClick={handleGuestNav}
                          className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-[#FF385C] hover:bg-[#F7F7F7]"
                        >
                          <Compass className="h-4 w-4 text-[#FF385C]" />
                          Switch to travelling
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          logout();
                        }}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-[#222222] hover:bg-[#F7F7F7]"
                      >
                        <LogOut className="h-4 w-4 text-[#717171]" />
                        Log out
                      </button>
                    </div>
                  )}

                  {/* Theme Switcher + 1-Click Demo Account Switcher */}
                  <div className="mt-1 border-t border-[#EBEBEB] bg-[#F7F7F7] px-4 py-3 space-y-3">
                    <button
                      type="button"
                      onClick={toggleTheme}
                      className="flex w-full items-center justify-between rounded-lg border border-[#DDDDDD] bg-white px-3 py-2 text-xs font-semibold text-[#222222] transition hover:border-[#222222]"
                    >
                      <span className="flex items-center gap-2">
                        {theme === "dark" ? (
                          <Sun className="h-3.5 w-3.5 text-amber-400" />
                        ) : (
                          <Moon className="h-3.5 w-3.5 text-[#222222]" />
                        )}
                        {theme === "dark" ? "Light mode" : "Dark mode"}
                      </span>
                      <span className="rounded bg-[#F7F7F7] px-1.5 py-0.5 text-[10px] font-medium text-[#717171]">
                        {theme === "dark" ? "ON" : "OFF"}
                      </span>
                    </button>

                    <div>
                      <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#717171]">
                      <Sparkles className="h-3.5 w-3.5 text-[#FF385C]" />
                      Switch Demo Account
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          setMenuOpen(false);
                          await switchDemoAccount("guest");
                        }}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                          user?.email === "guest@airbnb.co.in"
                            ? "border-[#222222] bg-[#222222] text-white"
                            : "border-[#DDDDDD] bg-white text-[#222222] hover:border-[#222222]"
                        }`}
                      >
                        Demo Guest
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          setMenuOpen(false);
                          await switchDemoAccount("host");
                        }}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                          user?.email === "host@airbnb.co.in"
                            ? "border-[#222222] bg-[#222222] text-white"
                            : "border-[#DDDDDD] bg-white text-[#222222] hover:border-[#222222]"
                        }`}
                      >
                        Demo Host
                      </button>
                    </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Mode Tabs Strip (All / Homes / Experiences / Services) */}
        {isHomePage && !compactExpanded && !showCompactHeader && (
          <nav
            aria-label="Mobile explore modes"
            className="no-scrollbar flex items-center justify-around gap-1 overflow-x-auto pb-2 pt-0.5 md:hidden"
          >
            {(
              [
                { id: "all", label: "All", Icon: AllGlobeIcon },
                { id: "homes", label: "Homes", Icon: HomesHouseIcon },
                {
                  id: "experiences",
                  label: "Experiences",
                  Icon: ExperiencesBalloonIcon,
                },
                { id: "services", label: "Services", Icon: ServicesBellIcon },
              ] as const
            ).map(({ id, label, Icon }) => {
              const isActive = activeNavTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleTabSelect(id)}
                  className={`flex shrink-0 items-center gap-1.5 border-b-2 px-2 py-1.5 text-xs transition ${
                    isActive
                      ? "border-[#222222] font-semibold text-[#222222]"
                      : "border-transparent font-medium text-[#717171]"
                  }`}
                >
                  <Icon className="h-6 w-6 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Row 2: Segmented airbnb.co.in Search Bar (Where | When | Who + Expanding Search CTA) */}
        <div
          ref={searchBarContainerRef}
          className={`relative transition-all duration-300 ease-out ${
            showFullSearchRow
              ? "max-h-[110px] translate-y-0 scale-100 pb-3.5 pt-1 opacity-100 sm:pb-4"
              : "pointer-events-none max-h-0 -translate-y-4 scale-90 overflow-hidden pb-0 pt-0 opacity-0"
          }`}
        >
          <form
            onSubmit={applySearch}
            className={`relative mx-auto flex w-full max-w-[850px] items-center rounded-full border transition-colors ${
              isAnySegmentOpen
                ? "border-[#DDDDDD] bg-[#EBEBEB] shadow-lg"
                : "border-[#DDDDDD] bg-white shadow-[0_6px_20px_rgba(0,0,0,0.08)]"
            }`}
          >
            {/* Segment 1: WHERE */}
            <div
              onClick={() => openSegment("where")}
              className={`relative min-w-0 flex-1 cursor-pointer rounded-full px-4 py-2.5 transition sm:px-6 sm:py-3 ${
                activeSegment === "where"
                  ? "bg-white shadow-[0_6px_20px_rgba(0,0,0,0.12)]"
                  : isAnySegmentOpen
                  ? "hover:bg-[#DDDDDD]/60"
                  : "hover:bg-[#F7F7F7]"
              }`}
            >
              <label className="block cursor-pointer text-[11px] font-semibold text-[#222222] sm:text-xs">
                Where
              </label>
              <div className="flex min-w-0 items-center gap-1">
                <input
                  type="text"
                  value={locationInput}
                  onFocus={() => openSegment("where")}
                  onChange={(e) => {
                    setLocationInput(e.target.value);
                    if (activeSegment !== "where") setActiveSegment("where");
                  }}
                  placeholder="Search destinations"
                  className="min-w-0 w-full bg-transparent text-xs font-medium text-[#222222] placeholder-[#717171] outline-none sm:text-sm"
                />
                {locationInput && activeSegment === "where" && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLocationInput("");
                    }}
                    className="shrink-0 rounded-full p-0.5 text-[#717171] hover:bg-[#EBEBEB]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {!isAnySegmentOpen && <div className="hidden h-7 w-px bg-[#DDDDDD] sm:block" />}

            {/* Segment 2: WHEN */}
            <button
              type="button"
              onClick={() =>
                setActiveSegment((prev) => (prev === "when" ? null : "when"))
              }
              className={`hidden min-w-0 flex-1 rounded-full px-6 py-3 text-left transition sm:block ${
                activeSegment === "when"
                  ? "bg-white shadow-[0_6px_20px_rgba(0,0,0,0.12)]"
                  : isAnySegmentOpen
                  ? "hover:bg-[#DDDDDD]/60"
                  : "hover:bg-[#F7F7F7]"
              }`}
            >
              <div className="text-xs font-semibold text-[#222222]">When</div>
              <div
                className={`truncate text-sm ${
                  dateRange?.from || dateMode === "flexible"
                    ? "font-semibold text-[#222222]"
                    : "text-[#717171]"
                }`}
              >
                {draftWhenText}
              </div>
            </button>

            {!isAnySegmentOpen && <div className="h-6 w-px shrink-0 bg-[#DDDDDD] sm:h-7" />}

            {/* Segment 3: WHO + Coral Search Button */}
            <div
              onClick={() => openSegment("who")}
              className={`flex min-w-0 flex-1 cursor-pointer items-center justify-between rounded-full py-1 pl-3.5 pr-1.5 transition sm:flex-[1.15] sm:py-1.5 sm:pl-6 sm:pr-2 ${
                activeSegment === "who"
                  ? "bg-white shadow-[0_6px_20px_rgba(0,0,0,0.12)]"
                  : isAnySegmentOpen
                  ? "hover:bg-[#DDDDDD]/60"
                  : "hover:bg-[#F7F7F7]"
              }`}
            >
              <div className="min-w-0 pr-1.5 sm:pr-2">
                <div className="text-[11px] font-semibold text-[#222222] sm:text-xs">
                  Who
                </div>
                <div
                  className={`truncate text-xs sm:text-sm ${
                    draftWhoParts.length > 0
                      ? "font-semibold text-[#222222]"
                      : "text-[#717171]"
                  }`}
                >
                  {draftWhoText}
                </div>
              </div>

              <button
                type="submit"
                onClick={(e) => e.stopPropagation()}
                className={`flex h-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#FF385C] to-[#E31C5F] text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:brightness-95 sm:h-12 sm:text-sm ${
                  isAnySegmentOpen ? "gap-1.5 px-3.5 sm:gap-2 sm:px-5" : "w-10 sm:w-12"
                }`}
              >
                <Search className="h-4 w-4 stroke-[2.5]" />
                {isAnySegmentOpen && <span>Search</span>}
              </button>
            </div>
          </form>

          {/* Mobile Quick Segment Tabs inside Popover (so mobile users can jump to Dates / When easily!) */}
          {isAnySegmentOpen && (
            <div className="mt-2.5 flex justify-center gap-2 sm:hidden">
              {(
                [
                  { id: "where", label: "Where" },
                  { id: "when", label: "Dates" },
                  { id: "who", label: "Guests" },
                ] as const
              ).map((seg) => (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => setActiveSegment(seg.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    activeSegment === seg.id
                      ? "bg-[#222222] text-white"
                      : "border border-[#DDDDDD] bg-white text-[#222222]"
                  }`}
                >
                  {seg.label}
                </button>
              ))}
            </div>
          )}

          {/* POPOVER 1: WHERE (Left-aligned) */}
          {activeSegment === "where" && (
            <div className="absolute left-0 right-0 top-full z-50 mx-auto mt-3 max-w-[850px]">
              <div className="w-full max-w-[420px] rounded-3xl border border-[#EBEBEB] bg-white p-5 shadow-[0_12px_40px_rgba(0,0,0,0.16)]">
                <div className="mb-3 text-xs font-semibold text-[#717171]">
                  Suggested destinations
                </div>
                <div className="max-h-[340px] space-y-1 overflow-y-auto pr-1">
                  {filteredDestinations.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => setActiveSegment("when")}
                      className="flex w-full items-center gap-3.5 rounded-2xl p-2.5 text-left transition hover:bg-[#F7F7F7]"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F7F7F7] text-[#222222]">
                        <MapPin className="h-5 w-5" />
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-[#222222]">
                          Search &ldquo;{locationInput}&rdquo;
                        </div>
                        <div className="text-xs text-[#717171]">
                          Explore stays matching this location
                        </div>
                      </div>
                    </button>
                  ) : (
                    filteredDestinations.map((dest) => {
                      const DestIcon = dest.Icon;
                      return (
                        <button
                          key={dest.city}
                          type="button"
                          onClick={() => {
                            setLocationInput(dest.query);
                            setActiveSegment("when");
                          }}
                          className="flex w-full items-center gap-3.5 rounded-2xl p-2 text-left transition hover:bg-[#F7F7F7]"
                        >
                          <span
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${dest.bg} ${dest.color}`}
                          >
                            <DestIcon className="h-5 w-5" />
                          </span>
                          <div>
                            <div className="text-sm font-semibold text-[#222222]">
                              {dest.city}
                            </div>
                            <div className="text-xs text-[#717171]">
                              {dest.subtitle}
                            </div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* POPOVER 2: WHEN (Centered Dual-Month Calendar + Dates/Flexible) */}
          {activeSegment === "when" && (
            <div className="absolute left-0 right-0 top-full z-50 mx-auto mt-3 max-h-[70vh] max-w-[760px] overflow-y-auto rounded-3xl border border-[#EBEBEB] bg-white p-4 shadow-[0_12px_40px_rgba(0,0,0,0.16)] sm:p-6">
              {/* Dates / Flexible Pill Switcher */}
              <div className="mb-5 flex justify-center">
                <div className="inline-flex rounded-full bg-[#EBEBEB] p-1">
                  <button
                    type="button"
                    onClick={() => setDateMode("dates")}
                    className={`rounded-full px-6 py-1.5 text-sm font-semibold transition ${
                      dateMode === "dates"
                        ? "bg-white text-[#222222] shadow-sm"
                        : "text-[#717171] hover:text-[#222222]"
                    }`}
                  >
                    Dates
                  </button>
                  <button
                    type="button"
                    onClick={() => setDateMode("flexible")}
                    className={`rounded-full px-6 py-1.5 text-sm font-semibold transition ${
                      dateMode === "flexible"
                        ? "bg-white text-[#222222] shadow-sm"
                        : "text-[#717171] hover:text-[#222222]"
                    }`}
                  >
                    Flexible
                  </button>
                </div>
              </div>

              {dateMode === "dates" ? (
                <>
                  <div className="flex justify-center overflow-x-auto">
                    <DayPicker
                      mode="range"
                      selected={dateRange}
                      onSelect={setDateRange}
                      numberOfMonths={2}
                      disabled={{ before: new Date() }}
                    />
                  </div>

                  {/* Quick Flexibility Chips */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EBEBEB] pt-4">
                    <div className="flex flex-wrap gap-2">
                      {FLEX_CHIPS.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => setFlexChip(chip)}
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                            flexChip === chip
                              ? "border-2 border-[#222222] bg-[#F7F7F7] text-[#222222]"
                              : "border-[#DDDDDD] text-[#222222] hover:border-[#222222]"
                          }`}
                        >
                          {chip}
                        </button>
                      ))}
                    </div>

                    {dateRange?.from && (
                      <button
                        type="button"
                        onClick={() => setDateRange(undefined)}
                        className="text-xs font-semibold text-[#222222] underline hover:text-[#717171]"
                      >
                        Clear dates
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="py-6 text-center">
                  <p className="text-base font-semibold text-[#222222]">
                    How long would you like to stay?
                  </p>
                  <div className="mt-4 flex justify-center gap-3">
                    {(["Weekend", "Week", "Month"] as const).map((len) => (
                      <button
                        key={len}
                        type="button"
                        onClick={() => setFlexLength(len)}
                        className={`rounded-full border px-6 py-2.5 text-sm font-semibold transition ${
                          flexLength === len
                            ? "border-2 border-[#222222] bg-[#F7F7F7] text-[#222222]"
                            : "border-[#DDDDDD] text-[#222222] hover:border-[#222222]"
                        }`}
                      >
                        {len}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* POPOVER 3: WHO (Right-aligned Adults / Children / Infants / Pets) */}
          {activeSegment === "who" && (
            <div className="absolute left-0 right-0 top-full z-50 mx-auto mt-3 flex max-w-[850px] justify-end">
              <div className="max-h-[70vh] w-full max-w-[400px] overflow-y-auto rounded-3xl border border-[#EBEBEB] bg-white p-5 shadow-[0_12px_40px_rgba(0,0,0,0.16)] sm:p-6">
                {[
                  {
                    label: "Adults",
                    sub: "Ages 13 or above",
                    value: adults,
                    onDec: () => setAdults((a) => Math.max(0, a - 1)),
                    onInc: () => setAdults((a) => Math.min(16, a + 1)),
                    min: 0,
                  },
                  {
                    label: "Children",
                    sub: "Ages 2–12",
                    value: childrenCount,
                    onDec: () => setChildrenCount((c) => Math.max(0, c - 1)),
                    onInc: () => {
                      setChildrenCount((c) => Math.min(10, c + 1));
                      if (adults === 0) setAdults(1);
                    },
                    min: 0,
                  },
                  {
                    label: "Infants",
                    sub: "Under 2",
                    value: infants,
                    onDec: () => setInfants((i) => Math.max(0, i - 1)),
                    onInc: () => {
                      setInfants((i) => Math.min(5, i + 1));
                      if (adults === 0) setAdults(1);
                    },
                    min: 0,
                  },
                  {
                    label: "Pets",
                    sub: "Bringing a service animal?",
                    value: pets,
                    onDec: () => setPets((p) => Math.max(0, p - 1)),
                    onInc: () => {
                      setPets((p) => Math.min(5, p + 1));
                      if (adults === 0) setAdults(1);
                    },
                    min: 0,
                    underlineSub: true,
                  },
                ].map((row, idx, arr) => (
                  <div
                    key={row.label}
                    className={`flex items-center justify-between py-4 ${
                      idx < arr.length - 1 ? "border-b border-[#EBEBEB]" : ""
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#222222]">
                        {row.label}
                      </div>
                      <div
                        className={`text-xs text-[#717171] ${
                          row.underlineSub ? "underline" : ""
                        }`}
                      >
                        {row.sub}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={row.onDec}
                        disabled={row.value <= row.min}
                        aria-label={`Decrease ${row.label}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#B0B0B0] text-[#222222] transition hover:border-[#222222] disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-5 text-center text-sm font-medium text-[#222222]">
                        {row.value}
                      </span>
                      <button
                        type="button"
                        onClick={row.onInc}
                        aria-label={`Increase ${row.label}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#B0B0B0] text-[#222222] transition hover:border-[#222222]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
