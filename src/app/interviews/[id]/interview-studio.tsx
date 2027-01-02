"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Mic,
  MicOff,
  RefreshCw,
  Sparkles,
  Target,
} from "lucide-react";
import DeleteSessionButton from "@/components/delete-session-button";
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
  if (d === "easy") return { label: "Easy", classes: "bg-[#E9F8F0] text-[#008F46] border-[#B7E7CD]" };
  if (d === "hard") return { label: "Hard", classes: "bg-rose-50 text-rose-700 border-rose-200" };
  return { label: "Medium", classes: "bg-amber-50 text-amber-700 border-amber-200" };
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

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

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

  function updateQuestion(questionId: string, patch: Partial<QuestionState>) {
    setStates((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        ...patch,
      },
    }));
  }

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
      <article key={q.id} className="card-surface rounded-xl p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-[#E5E7EB] bg-[#F6F8FA] px-2.5 py-1 font-mono text-xs font-semibold text-[#101820]">
              Q{String(index + 1).padStart(2, "0")} / {String(questions.length).padStart(2, "0")}
            </span>
            <span className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${diff.classes}`}>
              {diff.label}
            </span>
            {st.feedback ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-[#B7E7CD] bg-[#E9F8F0] px-2.5 py-1 text-xs font-semibold text-[#008F46]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Scored {st.feedback.score}
              </span>
            ) : st.savedAnswer.trim() && !isDirty ? (
              <span className="rounded-md border border-[#E5E7EB] bg-[#F6F8FA] px-2.5 py-1 text-xs font-medium text-[#64748B]">
                Saved
              </span>
            ) : isDirty && st.draft.trim() ? (
              <span className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                Unsaved changes
              </span>
            ) : null}
          </div>
        </div>

        <h2 className="mt-4 text-xl font-semibold leading-snug tracking-tight text-[#101820] sm:text-[22px]">
          {q.question}
        </h2>
        <p className="mt-1.5 text-sm text-[#64748B]">
          Share a clear, concrete response. Include tradeoffs or measurable outcomes where relevant.
        </p>

        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor={`answer-${q.id}`} className="text-sm font-semibold text-[#101820]">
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
                  ? "border-rose-300 bg-rose-50 text-rose-700"
                  : "border-[#E5E7EB] bg-[#F6F8FA] text-[#101820] hover:border-[#00B85C] hover:bg-[#E9F8F0] hover:text-[#008F46]"
              } disabled:opacity-50`}
            >
              {isListening ? (
                <>
                  <MicOff className="h-3.5 w-3.5" />
                  Listening… Stop
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5 text-[#00B85C]" />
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
            className="w-full resize-y rounded-lg border border-[#E5E7EB] bg-[#F6F8FA]/50 p-4 text-[15px] leading-relaxed text-[#101820] placeholder:text-[#94A3B8] transition focus:border-[#00B85C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00B85C]/20"
          />

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 text-xs text-[#64748B] tabular-nums">
              <span>{wordCount} words</span>
              <span>·</span>
              <span>{st.draft.length.toLocaleString()} / 10,000 chars</span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => saveAnswer(q.id)}
                disabled={st.saving || st.evaluating || !st.draft.trim() || (!isDirty && Boolean(st.savedAnswer.trim()))}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#101820] transition hover:bg-[#F6F8FA] disabled:opacity-50"
              >
                {st.saving ? "Saving…" : !isDirty && st.savedAnswer.trim() ? "Saved" : "Save draft"}
              </button>

              <button
                type="button"
                onClick={() => evaluateAnswer(q.id, Boolean(st.feedback && !isDirty))}
                disabled={st.saving || st.evaluating || !st.draft.trim()}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#00B85C] px-4 text-xs font-semibold text-white transition hover:bg-[#008F46] active:scale-[0.98] disabled:opacity-55"
              >
                {st.evaluating ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Evaluating with AI…
                  </>
                ) : st.feedback && !isDirty ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Re-evaluate answer
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    {isDirty ? "Save & evaluate with AI" : "Evaluate with AI"}
                  </>
                )}
              </button>
            </div>
          </div>

          {st.message && (
            <p role="status" className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#008F46]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {st.message}
            </p>
          )}
          {st.error && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{st.error}</span>
            </div>
          )}
        </div>

        {/* AI Evaluation Panel */}
        {st.feedback && scoreMeta && (
          <section
            aria-label="AI evaluation feedback"
            className="mt-7 overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F6F8FA]"
          >
            <div className="bg-[#111827] p-5 text-white sm:p-6">
              <div className="flex flex-col gap-5 md:flex-row md:items-center">
                <div className="flex items-center gap-4 md:border-r md:border-white/10 md:pr-6">
                  <ScoreRing score={st.feedback.score} size={82} strokeWidth={7} dark />
                  <div>
                    <div className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#00B85C]">
                      <Award className="h-3.5 w-3.5" />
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

            <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
              <div className="rounded-lg border border-[#B7E7CD] bg-white p-4">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#008F46]">
                  <CheckCircle2 className="h-4 w-4" />
                  What worked well
                </h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#334155]">
                  {st.feedback.strengths.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00B85C]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-amber-200 bg-white p-4">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-amber-800">
                  <Target className="h-4 w-4 text-amber-600" />
                  What to improve
                </h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#334155]">
                  {st.feedback.improvements.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border-t border-[#E5E7EB] bg-[#E9F8F0] px-5 py-4 sm:px-6">
              <p className="text-sm leading-relaxed text-[#101820]">
                <span className="font-semibold text-[#008F46]">Recommended next step: </span>
                {st.feedback.nextStep}
              </p>
            </div>

            {st.feedback.sampleAnswer && (
              <div className="border-t border-[#E5E7EB] bg-white px-5 py-4 sm:px-6">
                <button
                  type="button"
                  onClick={() => updateQuestion(q.id, { showSample: !st.showSample })}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#101820] transition hover:text-[#008F46]"
                >
                  <BookOpen className="h-4 w-4 text-[#00B85C]" />
                  {st.showSample ? "Hide stronger example answer" : "Compare with a stronger example answer"}
                </button>
                {st.showSample && (
                  <div className="mt-3 rounded-lg border border-[#E5E7EB] bg-[#F6F8FA] p-4 text-sm leading-relaxed text-[#334155]">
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
    <div className="space-y-6">
      {/* Top Session Header */}
      <section className="card-surface rounded-xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] transition hover:text-[#101820]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to workspace
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-[-0.025em] text-[#101820] sm:text-3xl">
                {interview.role}
              </h1>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                  statusMeta.tone === "emerald"
                    ? "bg-[#E9F8F0] text-[#008F46] border-[#B7E7CD]"
                    : statusMeta.tone === "blue"
                      ? "bg-[#F6F8FA] text-[#101820] border-[#D1D5DB]"
                      : "bg-[#F6F8FA] text-[#64748B] border-[#E5E7EB]"
                }`}
              >
                {statusMeta.label}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              Started {formatShortDate(interview.createdAt)} · {metrics.answered}/{metrics.total} answered ·{" "}
              {metrics.evaluated}/{metrics.total} AI evaluated
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F6F8FA] px-3.5 font-mono text-xs font-semibold text-[#101820] tabular-nums transition hover:border-[#00B85C]"
              title={timerRunning ? "Click to pause timer" : "Click to resume timer"}
            >
              <Clock className={`h-4 w-4 ${timerRunning ? "text-[#00B85C]" : "text-[#64748B]"}`} />
              {formatTimer(elapsedSeconds)}
              <span className="font-sans text-[10px] font-medium text-[#64748B]">
                {timerRunning ? "Live" : "Paused"}
              </span>
            </button>

            {metrics.averageScore !== null && (
              <div className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111827] px-3.5 text-xs font-bold text-white tabular-nums">
                <Award className="h-4 w-4 text-[#00B85C]" />
                Avg <span className="text-[#00B85C]">{metrics.averageScore}</span>/100
              </div>
            )}

            <DeleteSessionButton interviewId={interview.id} redirectAfter="/dashboard" />
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Session progress</span>
            <span className="font-semibold tabular-nums text-[#101820]">{metrics.progressPct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full border border-[#E5E7EB] bg-[#F6F8FA]">
            <div
              className="h-full rounded-full bg-[#00B85C] transition-all duration-300"
              style={{ width: `${metrics.progressPct}%` }}
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] pt-4">
          <div className="inline-flex rounded-lg border border-[#E5E7EB] bg-[#F6F8FA] p-1">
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
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                  viewMode === tab.id
                    ? "bg-white text-[#101820] shadow-xs"
                    : "text-[#64748B] hover:text-[#101820]"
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
                        ? "bg-[#111827] text-white"
                        : evaluated
                          ? "border border-[#B7E7CD] bg-[#E9F8F0] text-[#008F46]"
                          : saved
                            ? "border border-[#D1D5DB] bg-white text-[#101820]"
                            : "border border-[#E5E7EB] bg-[#F6F8FA] text-[#64748B] hover:border-[#00B85C]"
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

      {viewMode === "focus" && questions[activeIndex] && (
        <div className="space-y-4">
          {renderQuestionCard(questions[activeIndex], activeIndex)}

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              disabled={activeIndex === 0}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 text-sm font-semibold text-[#101820] transition hover:bg-[#F6F8FA] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            {activeIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setActiveIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#101820] px-5 text-sm font-semibold text-white transition hover:bg-[#1E293B]"
              >
                Next question
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setViewMode("summary")}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#00B85C] px-5 text-sm font-semibold text-white transition hover:bg-[#008F46]"
              >
                View session report
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {viewMode === "all" && (
        <div className="space-y-5">
          {questions.map((q, idx) => renderQuestionCard(q, idx))}
        </div>
      )}

      {viewMode === "summary" && (
        <div className="space-y-6">
          <section className="rounded-xl border border-[#1F2937] bg-[#111827] p-6 text-white sm:p-8">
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
                  <p className="text-xs font-bold uppercase tracking-widest text-[#00B85C]">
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
                  <p className="rounded-lg border border-white/10 bg-white/5 p-4 text-xs text-slate-300">
                    Run AI evaluation on at least one saved response to see your session competency breakdown.
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="card-surface rounded-xl p-6">
            <h3 className="text-base font-semibold text-[#101820]">Question-by-question breakdown</h3>
            <div className="mt-4 divide-y divide-[#E5E7EB]">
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
                        <span className="font-mono text-xs font-bold text-[#64748B]">
                          Q{String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${diff.classes}`}>
                          {diff.label}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-[#101820]">{q.question}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {st.feedback ? (
                        <span className="rounded-lg bg-[#111827] px-2.5 py-1 text-xs font-bold text-[#00B85C] tabular-nums">
                          {st.feedback.score}/100
                        </span>
                      ) : st.savedAnswer.trim() ? (
                        <span className="rounded-lg border border-[#E5E7EB] bg-[#F6F8FA] px-2.5 py-1 text-xs font-semibold text-[#101820]">
                          Not evaluated
                        </span>
                      ) : (
                        <span className="rounded-lg bg-[#F6F8FA] px-2.5 py-1 text-xs font-medium text-[#64748B]">
                          Unanswered
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setActiveIndex(idx);
                          setViewMode("focus");
                        }}
                        className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#101820] transition hover:border-[#00B85C]"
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
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#00B85C] px-5 text-sm font-semibold text-white transition hover:bg-[#008F46]"
            >
              View overall analytics
            </Link>
            <Link
              href="/interviews/new"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-5 text-sm font-semibold text-[#101820] transition hover:bg-[#F6F8FA]"
            >
              Start another interview
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
