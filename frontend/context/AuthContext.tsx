"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";

const emptySubscribe = () => () => {};
import { toast } from "sonner";
import { api, getStoredToken, setStoredToken } from "@/lib/api";
import { User } from "@/types";

export type AuthModalMode = "login" | "register" | null;
export type ComingSoonTopic = "messages" | "verification" | null;

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  wishlistIds: Set<number>;
  authModalMode: AuthModalMode;
  comingSoonTopic: ComingSoonTopic;
  openAuthModal: (mode: "login" | "register") => void;
  closeAuthModal: () => void;
  openComingSoon: (topic: "messages" | "verification") => void;
  closeComingSoon: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: "guest" | "host";
  }) => Promise<void>;
  switchDemoAccount: (role: "guest" | "host") => Promise<User>;
  becomeHost: () => Promise<User>;
  becomeGuest: () => Promise<User>;
  logout: () => void;
  toggleWishlist: (listingId: number) => Promise<boolean>;
  refreshWishlists: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<Set<number>>(new Set());
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>(null);
  const [comingSoonTopic, setComingSoonTopic] = useState<ComingSoonTopic>(null);

  const refreshWishlists = useCallback(async () => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      setWishlistIds(new Set());
      return;
    }
    try {
      const items = await api.wishlists.list();
      setWishlistIds(new Set(items.map((item) => item.listing_id)));
    } catch {
      setWishlistIds(new Set());
    }
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      const stored = getStoredToken();
      if (!stored) {
        setIsLoading(false);
        return;
      }
      setToken(stored);
      try {
        const me = await api.auth.me();
        setUser(me);
        await refreshWishlists();
      } catch {
        setStoredToken(null);
        setToken(null);
        setUser(null);
        setWishlistIds(new Set());
      } finally {
        setIsLoading(false);
      }
    };
    initAuth();
  }, [refreshWishlists]);

  const applyAuthSession = useCallback(
    async (accessToken: string, nextUser: User) => {
      setStoredToken(accessToken);
      setToken(accessToken);
      setUser(nextUser);
      await refreshWishlists();
    },
    [refreshWishlists]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api.auth.login({ email, password });
      await applyAuthSession(res.access_token, res.user);
      setAuthModalMode(null);
      toast.success(`Welcome back, ${res.user.name.split(" ")[0]}!`);
    },
    [applyAuthSession]
  );

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      role: "guest" | "host";
    }) => {
      const res = await api.auth.register(payload);
      await applyAuthSession(res.access_token, res.user);
      setAuthModalMode(null);
      toast.success(`Welcome to Airbnb India, ${res.user.name.split(" ")[0]}!`);
    },
    [applyAuthSession]
  );

  const switchDemoAccount = useCallback(
    async (role: "guest" | "host") => {
      const res = await api.auth.demoSwitch(role);
      await applyAuthSession(res.access_token, res.user);
      setAuthModalMode(null);
      toast.success(
        `Switched to Demo ${role === "host" ? "Host" : "Guest"}: ${res.user.name}`
      );
      return res.user;
    },
    [applyAuthSession]
  );

  const becomeHost = useCallback(async () => {
    const res = await api.auth.becomeHost();
    await applyAuthSession(res.access_token, res.user);
    toast.success("Switched to Host mode!");
    return res.user;
  }, [applyAuthSession]);

  const becomeGuest = useCallback(async () => {
    const res = await api.auth.becomeGuest();
    await applyAuthSession(res.access_token, res.user);
    toast.success("Switched to Travelling (Guest) mode!");
    return res.user;
  }, [applyAuthSession]);

  const logout = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
    setWishlistIds(new Set());
    toast.success("Logged out successfully");
  }, []);

  const toggleWishlist = useCallback(
    async (listingId: number): Promise<boolean> => {
      if (!user) {
        setAuthModalMode("login");
        toast.info("Log in or use a Demo Account to save stays to your wishlist");
        return false;
      }

      const wasWishlisted = wishlistIds.has(listingId);
      // Optimistic update
      setWishlistIds((prev) => {
        const next = new Set(prev);
        if (wasWishlisted) {
          next.delete(listingId);
        } else {
          next.add(listingId);
        }
        return next;
      });

      try {
        const res = await api.wishlists.toggle(listingId);
        setWishlistIds((prev) => {
          const next = new Set(prev);
          if (res.is_wishlisted) {
            next.add(listingId);
          } else {
            next.delete(listingId);
          }
          return next;
        });
        toast.success(
          res.is_wishlisted ? "Saved to Wishlists" : "Removed from Wishlists"
        );
        return res.is_wishlisted;
      } catch (err) {
        // Revert optimistic update on failure
        setWishlistIds((prev) => {
          const next = new Set(prev);
          if (wasWishlisted) {
            next.add(listingId);
          } else {
            next.delete(listingId);
          }
          return next;
        });
        toast.error(
          err instanceof Error ? err.message : "Could not update wishlist"
        );
        return wasWishlisted;
      }
    },
    [user, wishlistIds]
  );

  return (
    <AuthContext.Provider
      value={{
        user: isHydrated ? user : null,
        token: isHydrated ? token : null,
        isLoading: !isHydrated || isLoading,
        wishlistIds: isHydrated ? wishlistIds : new Set(),
        authModalMode,
        comingSoonTopic,
        openAuthModal: (mode) => setAuthModalMode(mode),
        closeAuthModal: () => setAuthModalMode(null),
        openComingSoon: (topic) => setComingSoonTopic(topic),
        closeComingSoon: () => setComingSoonTopic(null),
        login,
        register,
        switchDemoAccount,
        becomeHost,
        becomeGuest,
        logout,
        toggleWishlist,
        refreshWishlists,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
