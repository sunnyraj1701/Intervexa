"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CodeIcon,
  LayersIcon,
  MessageSquareIcon,
  SparklesIcon,
} from "@/components/icons";
import type { Difficulty, InterviewType } from "@/lib/types";

const quickRoles = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Engineer",
  "Full-Stack Developer",
  "Data Scientist",
  "Product Manager",
  "UX Designer",
];

const interviewTypes: Array<{
  value: InterviewType;
  label: string;
  description: string;
  icon: typeof LayersIcon;
}> = [
  {
    value: "mixed",
    label: "Mixed",
    description: "Balanced technical & behavioral",
    icon: LayersIcon,
  },
  {
    value: "technical",
    label: "Technical",
    description: "Architecture, coding & systems",
    icon: CodeIcon,
  },
  {
    value: "behavioral",
    label: "Behavioral",
    description: "STAR stories & collaboration",
    icon: MessageSquareIcon,
  },
];

const difficultyOptions: Array<{ value: Difficulty; label: string; hint: string }> = [
  { value: "easy", label: "Foundational", hint: "Warm-up & core concepts" },
  { value: "medium", label: "Intermediate", hint: "Standard real-world bar" },
  { value: "hard", label: "Senior / Hard", hint: "Deep tradeoffs & ambiguity" },
];

const countOptions = [3, 5, 8];

export default function NewInterviewForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [role, setRole] = useState("");
  const [type, setType] = useState<InterviewType>("mixed");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [topics, setTopics] = useState("");
  const [count, setCount] = useState<number>(5);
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
        body: JSON.stringify({ role, type, difficulty, topics, count }),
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
    <form className="space-y-6" onSubmit={handleSubmit}>
      {/* Role */}
      <div>
        <label htmlFor="practice-role" className="mb-2 block text-sm font-semibold text-slate-900">
          Target role
        </label>
        <input
          id="practice-role"
          name="role"
          value={role}
          onChange={(event) => setRole(event.target.value)}
          placeholder="e.g. Full-Stack Software Engineer"
          minLength={2}
          maxLength={100}
          required
          className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
        />
        <div className="mt-2.5 flex flex-wrap gap-2">
          {(compact ? quickRoles.slice(0, 5) : quickRoles).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setRole(preset)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                role === preset
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-slate-900"
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Interview Type */}
      <div>
        <span className="mb-2 block text-sm font-semibold text-slate-900">Interview format</span>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {interviewTypes.map((option) => {
            const Icon = option.icon;
            const selected = type === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setType(option.value)}
                aria-pressed={selected}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                  selected
                    ? "border-blue-600 bg-blue-50/70 ring-1 ring-blue-600/20"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    selected ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className={`block text-sm font-semibold ${selected ? "text-blue-900" : "text-slate-900"}`}>
                    {option.label}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">{option.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Difficulty & Count */}
      <div className="grid gap-5 sm:grid-cols-12">
        <div className="sm:col-span-8">
          <span className="mb-2 block text-sm font-semibold text-slate-900">Difficulty level</span>
          <div className="grid grid-cols-3 gap-2">
            {difficultyOptions.map((option) => {
              const selected = difficulty === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setDifficulty(option.value)}
                  aria-pressed={selected}
                  className={`rounded-xl border px-3 py-2.5 text-left transition ${
                    selected
                      ? "border-blue-600 bg-blue-50/70 text-blue-900 ring-1 ring-blue-600/20"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <span className="block text-xs font-semibold sm:text-sm">{option.label}</span>
                  <span className="mt-0.5 hidden text-[11px] text-slate-500 sm:block">{option.hint}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="sm:col-span-4">
          <span className="mb-2 block text-sm font-semibold text-slate-900">Questions</span>
          <div className="grid grid-cols-3 gap-2">
            {countOptions.map((num) => {
              const selected = count === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => setCount(num)}
                  aria-pressed={selected}
                  className={`flex h-[58px] flex-col items-center justify-center rounded-xl border transition ${
                    selected
                      ? "border-blue-600 bg-blue-50/70 text-blue-700 ring-1 ring-blue-600/20"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <span className="text-base font-bold tabular-nums">{num}</span>
                  <span className="text-[10px] font-medium text-slate-500">Qs</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Focus Topics */}
      <div>
        <label htmlFor="practice-topics" className="mb-2 block text-sm font-semibold text-slate-900">
          Focus skills or topics{" "}
          <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <input
          id="practice-topics"
          name="topics"
          value={topics}
          onChange={(event) => setTopics(event.target.value)}
          placeholder="e.g. PostgreSQL, REST APIs, React hooks, conflict resolution"
          maxLength={240}
          className="h-11 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
        />
        <p className="mt-1.5 text-xs text-slate-500">
          Separate topics with commas so AI tailors your questions directly to your target stack or JD.
        </p>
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

      <div className="flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
        <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <SparklesIcon className="h-3.5 w-3.5 text-blue-600" />
          Questions are generated with AI (with curated fallback if offline).
        </p>
        <button
          type="submit"
          disabled={submitting || role.trim().length < 2}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
        >
          {submitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Generating questions…
            </>
          ) : (
            <>
              Start mock interview
              <ArrowRightIcon className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
