"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BrandLogo,
  CheckCircleIcon,
  SparklesIcon,
} from "@/components/icons";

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
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Left branding panel on desktop */}
      <aside className="dark-surface relative hidden flex-col justify-between p-12 text-white lg:col-span-5 lg:flex">
        <Link href="/" aria-label="Intervexa home">
          <BrandLogo inverted />
        </Link>

        <div className="max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-blue-200">
            <SparklesIcon className="h-3.5 w-3.5" />
            Your personal interview coach
          </div>
          <h2 className="mt-5 text-3xl font-bold leading-tight tracking-[-0.03em]">
            Build real interview confidence with every practice rep.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Practice tailored technical and behavioral questions, get honest 0–100 AI scoring, and track measurable progress across every role you target.
          </p>

          <ul className="mt-8 space-y-3 text-sm text-slate-200">
            <li className="flex items-center gap-2.5">
              <CheckCircleIcon className="h-4 w-4 shrink-0 text-emerald-400" />
              AI-generated questions by role, topic &amp; difficulty
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircleIcon className="h-4 w-4 shrink-0 text-emerald-400" />
              4-dimension rubric evaluation with sample answers
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircleIcon className="h-4 w-4 shrink-0 text-emerald-400" />
              Saved interview history &amp; trend analytics
            </li>
          </ul>
        </div>

        <p className="text-xs text-slate-400">© 2026 Intervexa · Interview AI Platform</p>
      </aside>

      {/* Right form panel */}
      <main className="auth-backdrop flex flex-col items-center justify-center px-5 py-12 lg:col-span-7">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <Link href="/" aria-label="Intervexa home">
              <BrandLogo />
            </Link>
          </div>

          <section
            className="brand-card-elevated rounded-2xl border border-slate-200/90 bg-white p-8 sm:p-9"
            aria-labelledby="auth-title"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
              {registering ? "Get started" : "Welcome back"}
            </p>
            <h1 id="auth-title" className="mt-2 text-2xl font-bold tracking-[-0.025em] text-slate-950 sm:text-3xl">
              {registering ? "Create your account" : "Sign in to Intervexa"}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {registering
                ? "Start your first AI mock interview in less than a minute."
                : "Pick up right where your last practice session left off."}
            </p>

            <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
              {registering && (
                <div>
                  <label htmlFor="auth-name" className="mb-1.5 block text-sm font-medium text-slate-700">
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
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="mb-1.5 block text-sm font-medium text-slate-700">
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
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="mb-1.5 block text-sm font-medium text-slate-700">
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
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                />
                {registering && (
                  <p className="mt-1.5 text-xs text-slate-500">Use at least 8 characters.</p>
                )}
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
                >
                  <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-65"
              >
                {submitting ? "Please wait…" : registering ? "Create account" : "Sign in"}
                {!submitting && <ArrowRightIcon className="h-4 w-4" />}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              {registering ? "Already have an account? " : "New to Intervexa? "}
              <Link
                href={registering ? "/login" : "/register"}
                className="font-semibold text-blue-600 transition hover:text-blue-700"
              >
                {registering ? "Log in" : "Create an account"}
              </Link>
            </p>
          </section>

          <Link
            href="/"
            className="mx-auto mt-6 flex w-fit items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-800"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Back to home
          </Link>
        </div>
      </main>
    </div>
  );
}
