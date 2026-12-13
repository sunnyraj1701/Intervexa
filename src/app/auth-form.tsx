"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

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
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="auth-brand" href="/" aria-label="Intervexa home">
          <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
          <span>intervexa</span>
        </Link>
        <p className="auth-kicker">YOUR NEXT OPPORTUNITY STARTS HERE</p>
        <h1 id="auth-title">{registering ? "Create your account" : "Welcome back"}</h1>
        <p className="auth-intro">
          {registering ? "Build your confidence, one practice session at a time." : "Sign in to continue your interview practice."}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {registering && (
            <label>
              Your name
              <input name="name" type="text" autoComplete="name" minLength={2} maxLength={100} required />
            </label>
          )}
          <label>
            Email address
            <input name="email" type="email" autoComplete="email" maxLength={255} required />
          </label>
          <label>
            Password
            <input name="password" type="password" autoComplete={registering ? "new-password" : "current-password"} minLength={registering ? 8 : undefined} required />
            {registering && <span className="password-hint">Use at least 8 characters.</span>}
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? "Please wait…" : registering ? "Create account" : "Log in"}
            {!submitting && <span aria-hidden="true">→</span>}
          </button>
        </form>

        <p className="auth-switch">
          {registering ? "Already have an account? " : "New to Intervexa? "}
          <Link href={registering ? "/login" : "/register"}>{registering ? "Log in" : "Create an account"}</Link>
        </p>
        <Link className="auth-back" href="/">← Back to home</Link>
      </section>
    </main>
  );
}
