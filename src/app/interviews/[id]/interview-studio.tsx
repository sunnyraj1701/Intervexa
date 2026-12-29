"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import DeleteSessionButton from "@/components/delete-session-button";
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  AwardIcon,
  BookOpenIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  MicIcon,
  MicOffIcon,
  RefreshIcon,
  SparklesIcon,
  TargetIcon,
} from "@/components/icons";
import { DimensionBars, ScoreRing } from "@/components/score-visuals";
import {
  formatShortDate,
  getScoreLabel,
  getStatusLabel,
  normalizeDifficulty,
  parseFeedback,
  type CoachingFeedback,
  type FeedbackDimensions,
} from "@/lib/types";

export type StudioQuestion = {
  id: string;
  question: string;
  difficulty: string | null;
  answer: string;
  feedbackRaw: string | null;
};

type ViewMode = "focus" | "all" | "summary";

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
};

type QuestionState = {
  draft: string;
  savedAnswer: string;
  feedback: CoachingFeedback | null;
  saving: boolean;
  evaluating: boolean;
  message: string;
  error: string;
  showSample: boolean;
};

function formatTimer(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function difficultyBadge(value: string | null) {
  const d = normalizeDifficulty(value);
  if (d === "easy") return { label: "Easy", classes: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
  if (d === "hard") return { label: "Hard", classes: "bg-rose-50 text-rose-700 ring-rose-200" };
  return { label: "Medium", classes: "bg-amber-50 text-amber-700 ring-amber-200" };
}

export default function InterviewStudio({
  interview,
  questions,
}: {
  interview: {
    id: string;
    role: string;
    status: string | null;
    score: number | null;
    createdAt: string;
  };
  questions: StudioQuestion[];
}) {
  const [viewMode, setViewMode] = useState<ViewMode>("focus");
  const [activeIndex, setActiveIndex] = useState(() => {
    const firstUnanswered = questions.findIndex((q) => !q.answer.trim());
    return firstUnanswered >= 0 ? firstUnanswered : 0;
  });

  const [states, setStates] = useState<Record<string, QuestionState>>(() => {
    const map: Record<string, QuestionState> = {};
    for (const q of questions) {
      map[q.id] = {
        draft: q.answer,
        savedAnswer: q.answer,
        feedback: parseFeedback(q.feedbackRaw),
        saving: false,
        evaluating: false,
        message: "",
        error: "",
        showSample: false,
      };
    }
    return map;
  });

  // Session timer
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  // Voice dictation
  const [listeningQuestionId, setListeningQuestionId] = useState<string | null>(null);
  const [speechSupported] = useState(() => {
    if (typeof window === "undefined") return true;
    const w = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  });
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  function toggleVoiceDictation(questionId: string) {
    if (listeningQuestionId === questionId) {
      recognitionRef.current?.stop();
      setListeningQuestionId(null);
      return;
    }

    recognitionRef.current?.stop();
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognition) {
      updateQuestion(questionId, {
        error: "Voice dictation is not supported in this browser. Try Chrome or Edge.",
      });
      return;
    }

    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognitionRef.current = recognition;

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) {
          transcript += `${event.results[i][0].transcript} `;
        }
      }
      if (transcript.trim()) {
        setStates((prev) => {
          const cur = prev[questionId];
          const sep = cur.draft.trim().length > 0 && !cur.draft.endsWith(" ") ? " " : "";
          return {
            ...prev,
            [questionId]: {
              ...cur,
              draft: `${cur.draft}${sep}${transcript.trim()}`,
              message: "",
              error: "",
            },
          };
        });
      }
    };

    recognition.onerror = (event) => {
      setListeningQuestionId(null);
      if (event.error !== "aborted") {
        updateQuestion(questionId, {
          error: "Microphone access was interrupted. Check permissions and try again.",
        });
      }
    };

    recognition.onend = () => {
      setListeningQuestionId((current) => (current === questionId ? null : current));
    };

    updateQuestion(questionId, { error: "", message: "" });
    try {
      recognition.start();
      setListeningQuestionId(questionId);
    } catch {
      updateQuestion(questionId, { error: "Could not start voice dictation right now." });
    }
  }

  function updateQuestion(questionId: string, patch: Partial<QuestionState>) {
    setStates((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        ...patch,
      },
    }));
  }

  async function saveAnswer(questionId: string): Promise<boolean> {
    const current = states[questionId];
    const trimmed = current.draft.trim();
    if (!trimmed) {
      updateQuestion(questionId, { error: "Write or dictate your answer before saving." });
      return false;
    }

    updateQuestion(questionId, { saving: true, error: "", message: "" });
    try {
      const response = await fetch(`/api/questions/${questionId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer: trimmed }),
      });
      const result = await response.json();
      if (!response.ok) {
        updateQuestion(questionId, {
          saving: false,
          error: result.error ?? "Could not save your answer.",
        });
        return false;
      }

      updateQuestion(questionId, {
        saving: false,
        savedAnswer: trimmed,
        draft: trimmed,
        feedback: result.feedbackCleared ? null : current.feedback,
        message: "Answer saved.",
      });
      return true;
    } catch {
      updateQuestion(questionId, {
        saving: false,
        error: "Could not reach the server. Check your connection.",
      });
      return false;
    }
  }

  async function evaluateAnswer(questionId: string, regenerate = false) {
    const current = states[questionId];
    const hasUnsavedChanges = current.draft.trim() !== current.savedAnswer.trim();

    if (!current.savedAnswer.trim() || hasUnsavedChanges) {
      const ok = await saveAnswer(questionId);
      if (!ok) return;
    }

    updateQuestion(questionId, { evaluating: true, error: "", message: "" });
    try {
      const response = await fetch(`/api/questions/${questionId}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ regenerate }),
      });
      const result = await response.json();
      if (!response.ok) {
        updateQuestion(questionId, {
          evaluating: false,
          error: result.error ?? "Could not evaluate your answer right now.",
        });
        return;
      }

      updateQuestion(questionId, {
        evaluating: false,
        feedback: result.feedback as CoachingFeedback,
        message: regenerate ? "Feedback updated." : "AI evaluation complete.",
      });
    } catch {
      updateQuestion(questionId, {
        evaluating: false,
        error: "Could not reach the AI coach. Please try again.",
      });
    }
  }

  // Aggregated live session metrics
  const metrics = useMemo(() => {
    const total = questions.length;
    let answered = 0;
    let evaluated = 0;
    const scores: number[] = [];
    const dimTotals = { technical: 0, clarity: 0, structure: 0, relevance: 0 };

    for (const q of questions) {
      const st = states[q.id];
      if (st?.savedAnswer.trim()) answered += 1;
      if (st?.feedback) {
        evaluated += 1;
        scores.push(st.feedback.score);
        dimTotals.technical += st.feedback.dimensions.technical;
        dimTotals.clarity += st.feedback.dimensions.clarity;
        dimTotals.structure += st.feedback.dimensions.structure;
        dimTotals.relevance += st.feedback.dimensions.relevance;
      }
    }

    const averageScore =
      scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
    const dimensions: FeedbackDimensions | null =
      evaluated > 0
        ? {
            technical: Math.round(dimTotals.technical / evaluated),
            clarity: Math.round(dimTotals.clarity / evaluated),
            structure: Math.round(dimTotals.structure / evaluated),
            relevance: Math.round(dimTotals.relevance / evaluated),
          }
        : null;

    const status =
      total > 0 && answered === total ? "completed" : answered > 0 ? "in_progress" : "pending";

    return {
      total,
      answered,
      evaluated,
      progressPct: total > 0 ? Math.round((answered / total) * 100) : 0,
      averageScore,
      dimensions,
      status,
    };
  }, [questions, states]);

  const statusMeta = getStatusLabel(metrics.status);

  function renderQuestionCard(q: StudioQuestion, index: number) {
    const st = states[q.id];
    const diff = difficultyBadge(q.difficulty);
    const wordCount = st.draft.trim() ? st.draft.trim().split(/\s+/).length : 0;
    const isDirty = st.draft.trim() !== st.savedAnswer.trim();
    const isListening = listeningQuestionId === q.id;
    const scoreMeta = st.feedback ? getScoreLabel(st.feedback.score) : null;

    return (
      <article
        key={q.id}
        className="brand-card-shadow rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
      >
        {/* Question Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">
              Question {String(index + 1).padStart(2, "0")} of {String(questions.length).padStart(2, "0")}
            </span>
            <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ring-1 ${diff.classes}`}>
              {diff.label}
            </span>
            {st.feedback ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircleIcon className="h-3.5 w-3.5" />
                Scored {st.feedback.score}
              </span>
            ) : st.savedAnswer.trim() && !isDirty ? (
              <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                Saved
              </span>
            ) : isDirty && st.draft.trim() ? (
              <span className="rounded-md bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                Unsaved changes
              </span>
            ) : null}
          </div>
        </div>

        <h2 className="mt-4 text-xl font-semibold leading-snug tracking-tight text-slate-950 sm:text-[22px]">
          {q.question}
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">
          Share a clear, concrete response. Include tradeoffs or measurable outcomes where relevant.
        </p>

        {/* Answer Composer */}
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor={`answer-${q.id}`} className="text-sm font-semibold text-slate-800">
              Your response
            </label>

            <button
              type="button"
              onClick={() => toggleVoiceDictation(q.id)}
              disabled={!speechSupported && !isListening}
              title={
                speechSupported
                  ? isListening
                    ? "Stop voice dictation"
                    : "Dictate answer using microphone"
                  : "Voice dictation requires Chrome or Edge"
              }
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                isListening
                  ? "border-rose-300 bg-rose-50 text-rose-700 animate-pulse"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              } disabled:opacity-50`}
            >
              {isListening ? (
                <>
                  <MicOffIcon className="h-3.5 w-3.5" />
                  Listening… Stop
                </>
              ) : (
                <>
                  <MicIcon className="h-3.5 w-3.5" />
                  Voice input
                </>
              )}
            </button>
          </div>

          <textarea
            id={`answer-${q.id}`}
            value={st.draft}
            onChange={(event) => {
              updateQuestion(q.id, {
                draft: event.target.value,
                message: "",
                error: "",
              });
            }}
            rows={7}
            maxLength={10000}
            placeholder="Structure your answer clearly… (Tip: Situation → Task → Action → Result for behavioral questions, or Requirements → Design → Tradeoffs for technical ones.)"
            className="w-full resize-y rounded-xl border border-slate-300 bg-slate-50/40 p-4 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10"
          />

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums">
              <span>{wordCount} words</span>
              <span>·</span>
              <span>{st.draft.length.toLocaleString()} / 10,000 chars</span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => saveAnswer(q.id)}
                disabled={st.saving || st.evaluating || !st.draft.trim() || (!isDirty && Boolean(st.savedAnswer.trim()))}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                {st.saving ? "Saving…" : !isDirty && st.savedAnswer.trim() ? "Saved" : "Save draft"}
              </button>

              <button
                type="button"
                onClick={() => evaluateAnswer(q.id, Boolean(st.feedback && !isDirty))}
                disabled={st.saving || st.evaluating || !st.draft.trim()}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-55"
              >
                {st.evaluating ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Evaluating with AI…
                  </>
                ) : st.feedback && !isDirty ? (
                  <>
                    <RefreshIcon className="h-3.5 w-3.5" />
                    Re-evaluate answer
                  </>
                ) : (
                  <>
                    <SparklesIcon className="h-3.5 w-3.5" />
                    {isDirty ? "Save & evaluate with AI" : "Evaluate with AI"}
                  </>
                )}
              </button>
            </div>
          </div>

          {st.message && (
            <p role="status" className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckCircleIcon className="h-3.5 w-3.5" />
              {st.message}
            </p>
          )}
          {st.error && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
            >
              <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{st.error}</span>
            </div>
          )}
        </div>

        {/* AI Evaluation Panel */}
        {st.feedback && scoreMeta && (
          <section
            aria-label="AI evaluation feedback"
            className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70"
          >
            {/* Dark Score Banner */}
            <div className="dark-surface p-5 text-white sm:p-6">
              <div className="flex flex-col gap-5 md:flex-row md:items-center">
                <div className="flex items-center gap-4 md:border-r md:border-white/10 md:pr-6">
                  <ScoreRing score={st.feedback.score} size={82} strokeWidth={7} dark />
                  <div>
                    <div className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-blue-300">
                      <AwardIcon className="h-3.5 w-3.5" />
                      {scoreMeta.label}
                    </div>
                    <p className="mt-1 max-w-xs text-sm leading-relaxed text-slate-200">
                      {st.feedback.summary}
                    </p>
                  </div>
                </div>
                <div className="flex-1">
                  <DimensionBars dimensions={st.feedback.dimensions} compact dark />
                </div>
              </div>
            </div>

            {/* Strengths & Improvements */}
            <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
              <div className="rounded-xl border border-emerald-200/70 bg-white p-4">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-emerald-800">
                  <CheckCircleIcon className="h-4 w-4 text-emerald-600" />
                  What worked well
                </h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700">
                  {st.feedback.strengths.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-amber-200/70 bg-white p-4">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-amber-800">
                  <TargetIcon className="h-4 w-4 text-amber-600" />
                  What to improve
                </h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700">
                  {st.feedback.improvements.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Next Step */}
            <div className="border-t border-slate-200 bg-blue-50/60 px-5 py-4 sm:px-6">
              <p className="text-sm leading-relaxed text-slate-800">
                <span className="font-semibold text-blue-800">Recommended next step: </span>
                {st.feedback.nextStep}
              </p>
            </div>

            {/* Sample Improved Answer */}
            {st.feedback.sampleAnswer && (
              <div className="border-t border-slate-200 bg-white px-5 py-4 sm:px-6">
                <button
                  type="button"
                  onClick={() => updateQuestion(q.id, { showSample: !st.showSample })}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 transition hover:text-blue-700"
                >
                  <BookOpenIcon className="h-4 w-4 text-blue-600" />
                  {st.showSample ? "Hide stronger example answer" : "Compare with a stronger example answer"}
                </button>
                {st.showSample && (
                  <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                    {st.feedback.sampleAnswer}
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </article>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Top Session Header */}
      <section className="brand-card-shadow rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-slate-800"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              Back to workspace
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-[-0.025em] text-slate-950 sm:text-3xl">
                {interview.role}
              </h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${
                  statusMeta.tone === "emerald"
                    ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                    : statusMeta.tone === "blue"
                      ? "bg-blue-50 text-blue-700 ring-blue-200"
                      : "bg-slate-100 text-slate-600 ring-slate-200"
                }`}
              >
                {statusMeta.label}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Started {formatShortDate(interview.createdAt)} · {metrics.answered}/{metrics.total} answered ·{" "}
              {metrics.evaluated}/{metrics.total} AI evaluated
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Timer */}
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-700 tabular-nums transition hover:bg-slate-100"
              title={timerRunning ? "Click to pause timer" : "Click to resume timer"}
            >
              <ClockIcon className={`h-4 w-4 ${timerRunning ? "text-blue-600" : "text-slate-400"}`} />
              {formatTimer(elapsedSeconds)}
              <span className="text-[10px] font-medium text-slate-400">
                {timerRunning ? "Pause" : "Paused"}
              </span>
            </button>

            {metrics.averageScore !== null && (
              <div className="inline-flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-3.5 text-xs font-bold text-white tabular-nums">
                <AwardIcon className="h-4 w-4 text-blue-300" />
                Avg {metrics.averageScore}/100
              </div>
            )}

            <DeleteSessionButton interviewId={interview.id} redirectAfter="/dashboard" />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-600">
            <span>Session progress</span>
            <span className="tabular-nums font-semibold text-slate-900">{metrics.progressPct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                metrics.progressPct === 100 ? "bg-emerald-500" : "bg-blue-600"
              }`}
              style={{ width: `${metrics.progressPct}%` }}
            />
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {(
              [
                { id: "focus", label: "Focus mode" },
                { id: "all", label: "All questions" },
                { id: "summary", label: "Session report" },
              ] as Array<{ id: ViewMode; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  viewMode === tab.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {viewMode === "focus" && (
            <div className="flex flex-wrap items-center gap-1.5">
              {questions.map((q, idx) => {
                const st = states[q.id];
                const isCurrent = idx === activeIndex;
                const evaluated = Boolean(st?.feedback);
                const saved = Boolean(st?.savedAnswer.trim());
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Go to question ${idx + 1}`}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold tabular-nums transition ${
                      isCurrent
                        ? "bg-slate-900 text-white ring-2 ring-slate-900/20"
                        : evaluated
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                          : saved
                            ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200 hover:bg-blue-100"
                            : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Focus Mode */}
      {viewMode === "focus" && questions[activeIndex] && (
        <div className="space-y-4">
          {renderQuestionCard(questions[activeIndex], activeIndex)}

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              disabled={activeIndex === 0}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeftIcon className="h-4 w-4" />
              Previous
            </button>

            {activeIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setActiveIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Next question
                <ChevronRightIcon className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setViewMode("summary")}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                View session report
                <ChevronRightIcon className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* All Questions Mode */}
      {viewMode === "all" && (
        <div className="space-y-5">
          {questions.map((q, idx) => renderQuestionCard(q, idx))}
        </div>
      )}

      {/* Summary Report */}
      {viewMode === "summary" && (
        <div className="space-y-6">
          <section className="dark-surface rounded-2xl p-6 text-white sm:p-8">
            <div className="grid gap-6 md:grid-cols-12 md:items-center">
              <div className="flex items-center gap-5 md:col-span-6">
                {metrics.averageScore !== null ? (
                  <ScoreRing score={metrics.averageScore} size={108} strokeWidth={9} dark />
                ) : (
                  <div className="flex h-[108px] w-[108px] flex-col items-center justify-center rounded-full border-4 border-white/15 bg-white/5">
                    <span className="text-xl font-bold text-slate-300">—</span>
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-blue-300">
                    Session report
                  </p>
                  <h2 className="mt-1 text-2xl font-bold">
                    {metrics.averageScore !== null
                      ? `${getScoreLabel(metrics.averageScore).label} mock interview`
                      : "Evaluate answers to compute score"}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-300">
                    {metrics.answered} of {metrics.total} answered · {metrics.evaluated} AI evaluated · Time spent {formatTimer(elapsedSeconds)}
                  </p>
                </div>
              </div>

              <div className="md:col-span-6">
                {metrics.dimensions ? (
                  <DimensionBars dimensions={metrics.dimensions} compact dark />
                ) : (
                  <p className="rounded-xl border border-white/10 bg-white/5 p-4 text-xs text-slate-300">
                    Run AI evaluation on at least one saved response to see your session competency breakdown.
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="brand-card-shadow rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-semibold text-slate-900">Question-by-question breakdown</h3>
            <div className="mt-4 divide-y divide-slate-100">
              {questions.map((q, idx) => {
                const st = states[q.id];
                const diff = difficultyBadge(q.difficulty);
                return (
                  <div
                    key={q.id}
                    className="flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-400">
                          Q{String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className={`rounded px-2 py-0.5 text-[11px] font-semibold ring-1 ${diff.classes}`}>
                          {diff.label}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-slate-900">{q.question}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {st.feedback ? (
                        <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white tabular-nums">
                          {st.feedback.score}/100
                        </span>
                      ) : st.savedAnswer.trim() ? (
                        <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                          Not evaluated
                        </span>
                      ) : (
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                          Unanswered
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setActiveIndex(idx);
                          setViewMode("focus");
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        Open
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/analytics"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              View overall analytics
            </Link>
            <Link
              href="/interviews/new"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Start another interview
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
