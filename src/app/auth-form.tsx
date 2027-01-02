"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { easeOutSmooth } from "@/components/motion-provider";

type AuthFormProps = { mode: "register" | "login" };

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const registering = mode === "register";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form.entries())),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error ?? "Something went wrong. Please try again.");
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Couldn’t reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-[#F6F8FA] lg:grid-cols-12">
      {/* Left branding panel */}
      <aside className="relative hidden flex-col justify-between bg-[#111827] p-12 text-white lg:col-span-5 lg:flex">
        <Link href="/" aria-label="Intervexa home">
          <BrandLogo inverted />
        </Link>

        <div className="max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#00B85C]/40 bg-[#00B85C]/15 px-3 py-1 text-[11px] font-bold tracking-[0.08em] text-[#34D399]">
            <ShieldCheck className="h-3.5 w-3.5" />
            INTERVEXA WORKSPACE
          </span>
          <h2 className="mt-5 text-3xl font-bold leading-tight tracking-[-0.03em]">
            Practice technical interviews like the real thing.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Configure role-specific sessions, answer with voice or text, get scored 0–100 on a structured rubric, and track real progress in PostgreSQL.
          </p>

          <ul className="mt-8 space-y-3 text-sm text-slate-200">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00B85C]" />
              Role- &amp; topic-tailored AI question sets
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00B85C]" />
              4-dimension rubric evaluation &amp; sample answers
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00B85C]" />
              Saved session history &amp; trend analytics
            </li>
          </ul>
        </div>

        <p className="text-xs text-slate-400">© 2027 Intervexa · AI Interview Platform</p>
      </aside>

      {/* Right form panel */}
      <main className="flex flex-col items-center justify-center px-5 py-12 lg:col-span-7">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: easeOutSmooth }}
          className="w-full max-w-md"
        >
          <div className="mb-8 flex justify-center lg:hidden">
            <Link href="/" aria-label="Intervexa home">
              <BrandLogo />
            </Link>
          </div>

          <section
            className="card-surface rounded-xl p-8 sm:p-9"
            aria-labelledby="auth-title"
          >
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#008F46]">
              {registering ? "Create account" : "Welcome back"}
            </p>
            <h1 id="auth-title" className="mt-2 text-2xl font-bold tracking-[-0.025em] text-[#101820] sm:text-3xl">
              {registering ? "Sign up for Intervexa" : "Log in to Intervexa"}
            </h1>
            <p className="mt-2 text-sm text-[#64748B]">
              {registering
                ? "Start your first AI mock interview in less than a minute."
                : "Pick up right where your last practice session left off."}
            </p>

            <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
              {registering && (
                <div>
                  <label htmlFor="auth-name" className="mb-1.5 block text-sm font-semibold text-[#101820]">
                    Full name
                  </label>
                  <input
                    id="auth-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    minLength={2}
                    maxLength={100}
                    required
                    placeholder="Alex Morgan"
                    className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 text-sm text-[#101820] placeholder:text-[#94A3B8] transition focus:border-[#00B85C] focus:outline-none focus:ring-2 focus:ring-[#00B85C]/20"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="mb-1.5 block text-sm font-semibold text-[#101820]">
                  Email address
                </label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={255}
                  required
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 text-sm text-[#101820] placeholder:text-[#94A3B8] transition focus:border-[#00B85C] focus:outline-none focus:ring-2 focus:ring-[#00B85C]/20"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="mb-1.5 block text-sm font-semibold text-[#101820]">
                  Password
                </label>
                <input
                  id="auth-password"
                  name="password"
                  type="password"
                  autoComplete={registering ? "new-password" : "current-password"}
                  minLength={registering ? 8 : undefined}
                  required
                  placeholder={registering ? "At least 8 characters" : "Enter your password"}
                  className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 text-sm text-[#101820] placeholder:text-[#94A3B8] transition focus:border-[#00B85C] focus:outline-none focus:ring-2 focus:ring-[#00B85C]/20"
                />
                {registering && (
                  <p className="mt-1.5 text-xs text-[#64748B]">Use at least 8 characters.</p>
                )}
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="group mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#00B85C] text-sm font-semibold text-white transition hover:bg-[#008F46] active:scale-[0.98] disabled:opacity-65"
              >
                {submitting ? "Please wait…" : registering ? "Create Account" : "Log In"}
                {!submitting && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#64748B]">
              {registering ? "Already have an account? " : "New to Intervexa? "}
              <Link
                href={registering ? "/login" : "/register"}
                className="font-semibold text-[#008F46] transition hover:text-[#00B85C]"
              >
                {registering ? "Log in" : "Sign up"}
              </Link>
            </p>
          </section>

          <Link
            href="/"
            className="mx-auto mt-6 flex w-fit items-center gap-1.5 text-xs font-medium text-[#64748B] transition hover:text-[#101820]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to home
          </Link>
        </motion.div>
      </main>
    </div>
  );
}
