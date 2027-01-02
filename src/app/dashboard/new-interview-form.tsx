"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Code2,
  Layers,
  MessageSquareText,
  Sparkles,
} from "lucide-react";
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
  icon: typeof Layers;
}> = [
  {
    value: "mixed",
    label: "Mixed",
    description: "Balanced technical & behavioral",
    icon: Layers,
  },
  {
    value: "technical",
    label: "Technical",
    description: "Architecture, coding & systems",
    icon: Code2,
  },
  {
    value: "behavioral",
    label: "Behavioral",
    description: "STAR stories & collaboration",
    icon: MessageSquareText,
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
      <div>
        <label htmlFor="practice-role" className="mb-2 block text-sm font-semibold text-[#101820]">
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
          className="h-12 w-full rounded-lg border border-[#E5E7EB] bg-white px-4 text-sm text-[#101820] placeholder:text-[#94A3B8] transition focus:border-[#00B85C] focus:outline-none focus:ring-2 focus:ring-[#00B85C]/20"
        />
        <div className="mt-2.5 flex flex-wrap gap-2">
          {(compact ? quickRoles.slice(0, 5) : quickRoles).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setRole(preset)}
              className={`rounded-md border px-3 py-1 text-xs font-semibold transition ${
                role === preset
                  ? "border-[#00B85C] bg-[#E9F8F0] text-[#008F46]"
                  : "border-[#E5E7EB] bg-[#F6F8FA] text-[#64748B] hover:border-[#00B85C] hover:text-[#101820]"
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="mb-2 block text-sm font-semibold text-[#101820]">Interview format</span>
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
                className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition ${
                  selected
                    ? "border-[#00B85C] bg-[#E9F8F0]/70"
                    : "border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F6F8FA]"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${
                    selected ? "bg-[#00B85C] text-white" : "bg-[#F6F8FA] text-[#64748B] border border-[#E5E7EB]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[#101820]">
                    {option.label}
                  </span>
                  <span className="mt-0.5 block text-xs text-[#64748B]">{option.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-12">
        <div className="sm:col-span-8">
          <span className="mb-2 block text-sm font-semibold text-[#101820]">Difficulty level</span>
          <div className="grid grid-cols-3 gap-2">
            {difficultyOptions.map((option) => {
              const selected = difficulty === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setDifficulty(option.value)}
                  aria-pressed={selected}
                  className={`rounded-lg border px-3 py-2.5 text-left transition ${
                    selected
                      ? "border-[#00B85C] bg-[#E9F8F0]/70 text-[#101820]"
                      : "border-[#E5E7EB] bg-white text-[#64748B] hover:border-[#D1D5DB]"
                  }`}
                >
                  <span className="block text-xs font-semibold text-[#101820] sm:text-sm">
                    {option.label}
                  </span>
                  <span className="mt-0.5 hidden text-[11px] text-[#64748B] sm:block">{option.hint}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="sm:col-span-4">
          <span className="mb-2 block text-sm font-semibold text-[#101820]">Questions</span>
          <div className="grid grid-cols-3 gap-2">
            {countOptions.map((num) => {
              const selected = count === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => setCount(num)}
                  aria-pressed={selected}
                  className={`flex h-[58px] flex-col items-center justify-center rounded-lg border transition ${
                    selected
                      ? "border-[#00B85C] bg-[#E9F8F0]/70 text-[#008F46]"
                      : "border-[#E5E7EB] bg-white text-[#101820] hover:border-[#D1D5DB]"
                  }`}
                >
                  <span className="text-base font-bold tabular-nums">{num}</span>
                  <span className="text-[10px] font-medium text-[#64748B]">Qs</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="practice-topics" className="mb-2 block text-sm font-semibold text-[#101820]">
          Focus skills or topics{" "}
          <span className="font-normal text-[#64748B]">(optional)</span>
        </label>
        <input
          id="practice-topics"
          name="topics"
          value={topics}
          onChange={(event) => setTopics(event.target.value)}
          placeholder="e.g. PostgreSQL, REST APIs, React hooks, conflict resolution"
          maxLength={240}
          className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-4 text-sm text-[#101820] placeholder:text-[#94A3B8] transition focus:border-[#00B85C] focus:outline-none focus:ring-2 focus:ring-[#00B85C]/20"
        />
        <p className="mt-1.5 text-xs text-[#64748B]">
          Separate topics with commas so AI tailors your questions directly to your target stack or JD.
        </p>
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

      <div className="flex flex-col items-start justify-between gap-3 border-t border-[#E5E7EB] pt-5 sm:flex-row sm:items-center">
        <p className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
          <Sparkles className="h-3.5 w-3.5 text-[#00B85C]" />
          Generated with Gemini AI (curated fallback if offline).
        </p>
        <button
          type="submit"
          disabled={submitting || role.trim().length < 2}
          className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#00B85C] px-6 text-sm font-semibold text-white transition hover:bg-[#008F46] active:scale-[0.98] disabled:opacity-60 sm:w-auto"
        >
          {submitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Generating questions…
            </>
          ) : (
            <>
              Start mock interview
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
