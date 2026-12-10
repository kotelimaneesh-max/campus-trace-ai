"use client";

import { useEffect, useState } from "react";
import { motion, type Variants } from "framer-motion";
import {
  Camera,
  CheckCircle2,
  LogOut,
  Mail,
  QrCode,
  Radar,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

interface HealthState {
  status: string;
  supabaseConfigured: boolean;
  geminiConfigured: boolean;
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.08,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

const features = [
  {
    icon: Camera,
    title: "Gemini Visual AI Tagging",
    description:
      "Snap a photo or describe a lost item. Gemini extracts brand, color, wear marks, and hidden verification clues automatically.",
    accent: "from-cyan-400/20 to-sky-500/10 border-cyan-400/25 text-cyan-300",
  },
  {
    icon: Radar,
    title: "Cross-Campus Match Radar",
    description:
      "Scores lost and found reports across campus zones, timelines, and semantic attributes to surface high-confidence matches.",
    accent: "from-indigo-400/20 to-violet-500/10 border-indigo-400/25 text-indigo-300",
  },
  {
    icon: QrCode,
    title: "Zero-Fraud QR Handover",
    description:
      "Claimants answer AI-crafted hidden-detail questions before unlocking a verified one-time pickup QR pass.",
    accent: "from-emerald-400/20 to-teal-500/10 border-emerald-400/25 text-emerald-300",
  },
];

export function LandingHero() {
  const { user, signInWithGoogle, openAuthModal, signOut } = useAuth();
  const [health, setHealth] = useState<HealthState | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HealthState | null) => {
        if (active && data) setHealth(data);
      })
      .catch(() => {
        // Ignore transient health fetch failures
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleGoogleClick() {
    setAuthNotice(null);
    const res = await signInWithGoogle();
    if (!res.ok && res.error) {
      setAuthNotice(res.error);
    }
  }

  return (
    <main className="relative flex-1 overflow-hidden">
      {/* Ambient background glow + subtle grid */}
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-60" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-violet-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[320px] w-[420px] rounded-full bg-indigo-600/10 blur-[110px]" />

      <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mx-auto max-w-3xl text-center"
        >
          <motion.div variants={itemVariants} className="mb-6 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-200 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              CampusTrace AI • Phase 1 Foundation
            </span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-6xl"
          >
            Lost on campus? Let AI trace it back to you.
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg"
          >
            Report lost or found belongings in seconds. CampusTrace AI combines{" "}
            <span className="text-cyan-300">Google Gemini</span> visual intelligence with{" "}
            <span className="text-indigo-300">Supabase</span> real-time matching and hidden-detail
            verification so items return safely to their rightful owners.
          </motion.p>

          {/* Auth CTA or Logged-In Glass Card */}
          <motion.div variants={itemVariants} className="mt-9 flex flex-col items-center gap-4">
            {user ? (
              <div className="w-full max-w-lg rounded-2xl border border-emerald-400/25 bg-white/5 p-5 text-left shadow-2xl shadow-emerald-500/5 backdrop-blur-xl">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                          Authenticated Session
                        </p>
                        {user.mode === "demo" && (
                          <span className="rounded-md bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-cyan-300">
                            Demo Mode
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 break-all text-sm font-medium text-white">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={signOut}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-200"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleGoogleClick}
                  className="group inline-flex items-center gap-2.5 rounded-2xl border border-cyan-400/40 bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-violet-500/20 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/15 backdrop-blur-xl transition hover:border-cyan-300/70 hover:shadow-cyan-500/25"
                >
                  <ShieldCheck className="h-4 w-4 text-cyan-300 transition-transform group-hover:scale-110" />
                  Sign in with Google
                </button>

                <button
                  type="button"
                  onClick={openAuthModal}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-medium text-slate-100 backdrop-blur-xl transition hover:border-white/30 hover:bg-white/10"
                >
                  <Mail className="h-4 w-4 text-indigo-300" />
                  Quick Campus Email Sign-In
                </button>
              </div>
            )}

            {authNotice && (
              <p className="max-w-md rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-200">
                {authNotice}
              </p>
            )}

            {/* Live Environment Readiness Strip */}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 backdrop-blur-md">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    health?.status === "ok" ? "bg-emerald-400" : "bg-slate-500"
                  }`}
                />
                API Health: {health?.status === "ok" ? "Online" : "Checking..."}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 backdrop-blur-md">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    health?.supabaseConfigured ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                Supabase: {health?.supabaseConfigured ? "Configured" : "Awaiting .env.local"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 backdrop-blur-md">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    health?.geminiConfigured ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                Gemini AI: {health?.geminiConfigured ? "Configured" : "Awaiting .env.local"}
              </span>
            </div>
          </motion.div>
        </motion.div>

        {/* Glassmorphic Feature Grid */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mt-16 grid gap-5 md:grid-cols-3"
        >
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                whileHover={{ y: -4 }}
                className="group relative rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-xl shadow-black/20 backdrop-blur-xl transition-colors hover:border-white/20 hover:bg-white/[0.06]"
              >
                <div
                  className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border bg-gradient-to-br ${feature.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </motion.section>
      </div>
    </main>
  );
}
