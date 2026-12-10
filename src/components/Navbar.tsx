"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { LogOut, Mail, Radar, Sparkles } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { AuthModal } from "@/components/AuthModal";

function GoogleGlyph() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
      />
      <path
        fill="#34A853"
        d="M3.4 7.4l3.2 2.4C7.4 7.6 9.5 6 12 6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.2 12 2.2 8.2 2.2 5 4.4 3.4 7.4z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.8c2.6 0 4.8-.9 6.4-2.4l-3-2.5c-.8.6-1.9 1-3.4 1-3.9 0-5.2-2.5-5.5-3.8l-3.2 2.5C4.9 19.6 8.2 21.8 12 21.8z"
      />
      <path
        fill="#4285F4"
        d="M21.4 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.2-1 2.2-2.1 2.9l3 2.5c1.8-1.6 3-4.1 3-7.7z"
      />
    </svg>
  );
}

export function Navbar() {
  const { user, loading, openAuthModal, signInWithGoogle, signOut } = useAuth();

  return (
    <>
      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="sticky top-0 z-40 w-full border-b border-white/10 bg-slate-950/70 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-gradient-to-br from-cyan-500/20 via-indigo-500/20 to-violet-500/20 shadow-inner shadow-cyan-400/10">
              <Radar className="h-5 w-5 text-cyan-300 transition-transform duration-300 group-hover:rotate-45" />
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
            </div>
            <div className="flex flex-col">
              <span className="bg-gradient-to-r from-white via-cyan-100 to-indigo-200 bg-clip-text text-base font-semibold tracking-tight text-transparent">
                CampusTrace AI
              </span>
              <span className="hidden text-[10px] font-medium uppercase tracking-widest text-slate-400 sm:block">
                Smart Lost &amp; Found
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            {loading ? (
              <div className="h-9 w-40 animate-pulse rounded-xl bg-white/5" />
            ) : user ? (
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200 backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                  <span className="max-w-[150px] truncate font-medium sm:max-w-[220px]">
                    {user.email}
                  </span>
                  {user.mode === "demo" && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-cyan-300">
                      <Sparkles className="h-2.5 w-2.5" />
                      Demo
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={openAuthModal}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-400/40 hover:bg-white/10"
                >
                  <Mail className="h-3.5 w-3.5 text-cyan-300" />
                  <span className="hidden sm:inline">Quick Campus Email</span>
                  <span className="sm:hidden">Email</span>
                </button>

                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:border-cyan-400/50 hover:bg-white/15"
                >
                  <GoogleGlyph />
                  <span>Sign in with Google</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.header>

      <AuthModal />
    </>
  );
}
