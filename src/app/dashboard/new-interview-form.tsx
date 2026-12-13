"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function NewInterviewForm() {
  const router = useRouter();
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/interviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Couldn’t start your practice session.");
        return;
      }
      router.push(`/interviews/${result.interview.id}`);
      router.refresh();
    } catch {
      setError("Couldn’t reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="new-interview-form" onSubmit={handleSubmit}>
      <label htmlFor="practice-role">What role are you preparing for?</label>
      <div className="new-interview-fields">
        <input id="practice-role" name="role" value={role} onChange={(event) => setRole(event.target.value)} placeholder="e.g. Product designer" minLength={2} maxLength={100} required />
        <button className="button button-primary" type="submit" disabled={submitting}>
          {submitting ? "Starting…" : "Start practicing"}<span aria-hidden="true">→</span>
        </button>
      </div>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <p className="form-hint">Your session starts with five questions you can work through at your own pace.</p>
    </form>
  );
}
