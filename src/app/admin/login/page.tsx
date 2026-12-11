"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { SiteFooter } from "@/components/site-footer";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("desk@margal.placeholder");
  const [password, setPassword] = useState("margal-staff-2026");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError(true);
      return;
    }
    setError(false);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        router.push("/admin");
      } else {
        setError(true);
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-paper-50 text-navy-900">
      {/* Minimal Blended Gradient Header (Stitch AdminLogin) */}
      <header className="border-b border-concrete-200/40 bg-gradient-to-b from-navy-900/10 to-paper-50 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-4 flex items-center justify-between gap-4">
          <BrandLogo href="/" />

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-blue-700/25 bg-blue-700/10 shadow-sm text-blue-700 px-4 py-2 min-h-[44px] text-sm font-medium hover:bg-blue-700/20 hover:border-blue-700/45 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              <span>Back to home</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Centered Auth Card with Court Photo Background */}
      <main className="relative overflow-hidden flex-1 flex items-center justify-center px-6 py-14 md:py-24">
        <img
          src="/images/courts/court-wide.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-40"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-paper-50/90 via-paper-50/55 to-paper-50/90"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-md bg-surface/95 border border-concrete-200/70 rounded-lg shadow-sm p-6 md:p-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <div>
              <span className="inline-flex items-center rounded-full bg-blue-700/10 text-blue-700 border border-blue-700/25 px-3 py-1 font-accent italic font-bold uppercase text-xs tracking-wider">
                Staff Portal
              </span>
            </div>
            <h1 className="font-display text-[26px] md:text-[36px] text-navy-900 pt-1">
              Admin sign in
            </h1>
            <p className="text-sm text-slate-600">
              MARTA &amp; NILA schedule and payment desk.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="staff-email" className="text-xs font-medium text-navy-900">
                Staff email
              </label>
              <input
                id="staff-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-concrete-200 bg-surface shadow-sm px-3.5 py-2.5 min-h-[44px] text-sm text-navy-900"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="staff-password"
                  className="text-xs font-medium text-navy-900"
                >
                  Password
                </label>
                <span className="text-xs text-slate-600">
                  Margal Sports Center
                </span>
              </div>
              <div className="relative">
                <input
                  id="staff-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-md border border-concrete-200 bg-surface shadow-sm pl-3.5 pr-12 py-2.5 min-h-[44px] text-sm text-navy-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded text-slate-600 hover:text-navy-900 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 stroke-[1.75]" />
                  ) : (
                    <Eye className="w-4 h-4 stroke-[1.75]" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded bg-error-50 text-red-600 px-3 py-2 text-xs"
              >
                Enter both your staff email and password to continue.
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-rally-400/15 text-ink-900 border border-rally-400/45 shadow-sm hover:bg-rally-400 hover:text-cta-ink hover:border-rally-400 px-5 py-3 min-h-[44px] text-sm font-medium transition-all duration-150 active:scale-[0.97] cursor-pointer"
            >
              <span>Sign in to Admin</span>
              <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            </button>
          </form>

          <div className="pt-4 border-t border-concrete-200 flex items-center justify-between gap-2">
            <span className="text-xs text-slate-600">
              Authorized court staff only
            </span>
            <Link
              href="/hub"
              className="text-xs text-blue-700 hover:text-navy-900 underline underline-offset-4"
            >
              Player Booking Hub
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
