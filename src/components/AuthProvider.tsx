"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";

export interface AuthUser {
  id: string;
  email: string;
  mode: "supabase" | "demo";
}

interface ActionResult {
  ok: boolean;
  message?: string;
  error?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  supabaseConfigured: boolean;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<ActionResult>;
  sendEmailOtp: (email: string) => Promise<ActionResult>;
  verifyEmailOtp: (email: string, token: string) => Promise<ActionResult>;
  signInDemo: (email: string) => ActionResult;
  signOut: () => Promise<void>;
}

const DEMO_STORAGE_KEY = "campustrace_demo_user";

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredDemoUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (typeof parsed.email === "string" && parsed.email.includes("@")) {
      return {
        id: parsed.id || `demo-${parsed.email}`,
        email: parsed.email,
        mode: "demo",
      };
    }
  } catch {
    // Ignore malformed localStorage state
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const supabaseConfigured = isSupabaseConfigured();

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function initAuth() {
      if (supabase) {
        try {
          const {
            data: { user: supaUser },
          } = await supabase.auth.getUser();
          if (active && supaUser?.email) {
            setUser({
              id: supaUser.id,
              email: supaUser.email,
              mode: "supabase",
            });
            setLoading(false);
            return;
          }
        } catch {
          // Fall back to demo session check
        }
      }

      if (active) {
        setUser(readStoredDemoUser());
        setLoading(false);
      }
    }

    initAuth();

    if (!supabase) {
      return () => {
        active = false;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user?.email) {
        setUser({
          id: session.user.id,
          email: session.user.email,
          mode: "supabase",
        });
      } else {
        setUser(readStoredDemoUser());
      }
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const openAuthModal = useCallback(() => setIsAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setIsAuthModalOpen(false), []);

  const signInWithGoogle = useCallback(async (): Promise<ActionResult> => {
    const supabase = createClient();
    if (!supabase) {
      setIsAuthModalOpen(true);
      return {
        ok: false,
        error:
          "Supabase is not configured yet in .env.local. Use Quick Campus Email (Demo Session) to test immediately.",
      };
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    return { ok: true };
  }, []);

  const sendEmailOtp = useCallback(async (email: string): Promise<ActionResult> => {
    const normalized = email.trim().toLowerCase();
    if (!normalized || !normalized.includes("@")) {
      return { ok: false, error: "Please enter a valid campus email address." };
    }

    const supabase = createClient();
    if (!supabase) {
      return {
        ok: false,
        error: "Supabase is not configured yet. Use Instant Demo Session below.",
      };
    }

    const { error } = await supabase.auth.signInWithOtp({
      email: normalized,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    return {
      ok: true,
      message: `Verification link / code sent to ${normalized}. Check your inbox or enter the 6-digit OTP below.`,
    };
  }, []);

  const verifyEmailOtp = useCallback(
    async (email: string, token: string): Promise<ActionResult> => {
      const normalized = email.trim().toLowerCase();
      const code = token.trim();
      if (!code) {
        return { ok: false, error: "Enter the OTP code from your email." };
      }

      const supabase = createClient();
      if (!supabase) {
        return { ok: false, error: "Supabase is not configured." };
      }

      const { data, error } = await supabase.auth.verifyOtp({
        email: normalized,
        token: code,
        type: "email",
      });

      if (error) {
        return { ok: false, error: error.message };
      }

      if (data.user?.email) {
        setUser({
          id: data.user.id,
          email: data.user.email,
          mode: "supabase",
        });
        setIsAuthModalOpen(false);
      }

      return { ok: true, message: "Signed in successfully." };
    },
    []
  );

  const signInDemo = useCallback((email: string): ActionResult => {
    const normalized = email.trim().toLowerCase();
    if (!normalized || !normalized.includes("@")) {
      return { ok: false, error: "Please enter a valid campus email address." };
    }

    const demoUser: AuthUser = {
      id: `demo-${normalized}`,
      email: normalized,
      mode: "demo",
    };

    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(demoUser));
    } catch {
      // Proceed in-memory if storage is blocked
    }

    setUser(demoUser);
    setIsAuthModalOpen(false);
    return { ok: true, message: `Signed in as ${normalized} (Demo Session).` };
  }, []);

  const signOut = useCallback(async () => {
    const supabase = createClient();
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Ignore network errors during sign out
      }
    }
    try {
      window.localStorage.removeItem(DEMO_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      supabaseConfigured,
      isAuthModalOpen,
      openAuthModal,
      closeAuthModal,
      signInWithGoogle,
      sendEmailOtp,
      verifyEmailOtp,
      signInDemo,
      signOut,
    }),
    [
      user,
      loading,
      supabaseConfigured,
      isAuthModalOpen,
      openAuthModal,
      closeAuthModal,
      signInWithGoogle,
      sendEmailOtp,
      verifyEmailOtp,
      signInDemo,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
