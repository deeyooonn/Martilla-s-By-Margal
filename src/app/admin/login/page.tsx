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
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        router.replace("/admin");
      } else {
        const data = await res.json().catch(() => null);
        setError(data?.error || "Unable to sign in. Try again.");
      }
    } catch {
      setError("Unable to reach the staff sign-in service. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-paper-50 text-navy-900">
      {/* Minimal Blended Gradient Header (Stitch AdminLogin) */}
      <header className="stitch-header border-b border-concrete-200/40 bg-paper-50 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-1 flex items-center justify-between gap-2">
          <BrandLogo size="sm" />

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/"
              className="outline-action"
            >
              <ArrowLeft className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              <span>Back to home</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="stitch-sign-in flex-1 flex items-center justify-center bg-paper-50 px-6 py-14 md:py-24">
        <div className="w-full max-w-md surface-panel p-6 md:p-8 flex flex-col gap-6">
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

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="staff-email" className="text-xs font-medium text-navy-900">
                Staff email
              </label>
              <input
                id="staff-email"
                type="email"
                autoComplete="username"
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
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-md border border-concrete-200 bg-surface shadow-sm pl-3.5 pr-12 py-2.5 min-h-[44px] text-sm text-navy-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="text-action absolute right-1 top-1/2 size-10 min-h-10 -translate-y-1/2 px-0"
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
                className="rounded bg-error-50 text-red-600 dark:text-red-400 px-3 py-2 text-xs"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full workspace-action"
            >
              <span>{loading ? "Signing in..." : "Sign in"}</span>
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
