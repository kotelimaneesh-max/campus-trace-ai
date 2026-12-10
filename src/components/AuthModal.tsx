"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, ShieldCheck, Sparkles, X, ArrowRight, KeyRound } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

export function AuthModal() {
  const {
    isAuthModalOpen,
    closeAuthModal,
    supabaseConfigured,
    sendEmailOtp,
    verifyEmailOtp,
    signInDemo,
  } = useAuth();

  const [email, setEmail] = useState("alex.chen@campus.edu");
  const [otpToken, setOtpToken] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(
    null
  );

  async function handleOtpSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setBusy(true);

    try {
      if (!otpSent) {
        const res = await sendEmailOtp(email);
        if (res.ok) {
          setOtpSent(true);
          setFeedback({
            type: "success",
            text: res.message ?? "Check your email for the magic link or 6-digit code.",
          });
        } else {
          setFeedback({ type: "error", text: res.error ?? "Failed to send OTP." });
        }
      } else {
        const res = await verifyEmailOtp(email, otpToken);
        if (!res.ok) {
          setFeedback({ type: "error", text: res.error ?? "Invalid verification code." });
        }
      }
    } finally {
      setBusy(false);
    }
  }

  function handleDemoSignIn() {
    setFeedback(null);
    const res = signInDemo(email);
    if (!res.ok) {
      setFeedback({ type: "error", text: res.error ?? "Invalid email." });
    }
  }

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAuthModal}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-white/15 bg-slate-900/90 p-6 shadow-2xl shadow-cyan-500/10 backdrop-blur-2xl"
          >
            <button
              type="button"
              onClick={closeAuthModal}
              aria-label="Close sign-in modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 border border-cyan-400/30 text-cyan-300">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">Quick Campus Email Sign-In</h2>
                <p className="text-xs text-slate-400">
                  {supabaseConfigured
                    ? "Sign in with Supabase Email OTP or launch an instant Demo Session."
                    : "Supabase keys are blank — test right away with an Instant Demo Session."}
                </p>
              </div>
            </div>

            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="campus-email-input"
                  className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-300"
                >
                  Campus Email
                </label>
                <input
                  id="campus-email-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                />
              </div>

              {otpSent && supabaseConfigured && (
                <div>
                  <label
                    htmlFor="campus-otp-input"
                    className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-300"
                  >
                    6-Digit OTP Code
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      id="campus-otp-input"
                      type="text"
                      value={otpToken}
                      onChange={(e) => setOtpToken(e.target.value)}
                      placeholder="123456"
                      className="w-full rounded-xl border border-white/10 bg-slate-950/70 pl-9 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                    />
                  </div>
                </div>
              )}

              {feedback && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                    feedback.type === "error"
                      ? "border-rose-500/30 bg-rose-500/10 text-rose-200"
                      : "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <div className="flex flex-col gap-2.5 pt-1">
                {supabaseConfigured && (
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110 disabled:opacity-60"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {busy
                      ? "Working..."
                      : otpSent
                        ? "Verify Email OTP"
                        : "Send Supabase Email OTP"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleDemoSignIn}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:border-cyan-400/40 hover:bg-white/10"
                >
                  <Sparkles className="h-4 w-4 text-cyan-300" />
                  Continue with Instant Demo Session
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
