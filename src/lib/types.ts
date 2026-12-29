export type Difficulty = "easy" | "medium" | "hard";
export type InterviewType = "mixed" | "technical" | "behavioral";
export type InterviewStatus = "pending" | "in_progress" | "completed";

export type FeedbackDimensions = {
  technical: number;
  clarity: number;
  structure: number;
  relevance: number;
};

export type CoachingFeedback = {
  score: number;
  dimensions: FeedbackDimensions;
  summary: string;
  strengths: string[];
  improvements: string[];
  nextStep: string;
  sampleAnswer?: string;
  evaluatedAt?: string;
  source?: "ai";
};

export type GeneratedQuestion = {
  question: string;
  difficulty: Difficulty;
};

export type QuestionRecord = {
  id: string;
  question: string;
  difficulty: string | null;
  created_at: Date | string | null;
  answers: {
    answer: string | null;
    feedback: string | null;
    created_at?: Date | string | null;
  } | null;
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

export function clampScore(value: unknown, fallback = 70): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

export function normalizeDifficulty(value: unknown): Difficulty {
  const normalized = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (normalized === "easy" || normalized === "hard" || normalized === "medium") {
    return normalized;
  }
  return "medium";
}

export function normalizeInterviewType(value: unknown): InterviewType {
  const normalized = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (normalized === "technical" || normalized === "behavioral" || normalized === "mixed") {
    return normalized;
  }
  return "mixed";
}

export function normalizeStatus(value: unknown): InterviewStatus {
  const normalized = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (normalized === "completed" || normalized === "in_progress" || normalized === "pending") {
    return normalized;
  }
  return "pending";
}

export function parseFeedback(value: string | null | undefined): CoachingFeedback | null {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object") return null;
    const raw = parsed as Partial<CoachingFeedback> & {
      dimensions?: Partial<FeedbackDimensions>;
    };

    if (
      typeof raw.summary !== "string" ||
      !Array.isArray(raw.strengths) ||
      !raw.strengths.every((item) => typeof item === "string") ||
      !Array.isArray(raw.improvements) ||
      !raw.improvements.every((item) => typeof item === "string") ||
      typeof raw.nextStep !== "string"
    ) {
      return null;
    }

    const baseScore = typeof raw.score === "number" && Number.isFinite(raw.score)
      ? clampScore(raw.score)
      : 72;

    const dimensions: FeedbackDimensions = {
      technical: clampScore(raw.dimensions?.technical, baseScore),
      clarity: clampScore(raw.dimensions?.clarity, baseScore),
      structure: clampScore(raw.dimensions?.structure, baseScore),
      relevance: clampScore(raw.dimensions?.relevance, baseScore),
    };

    return {
      score: typeof raw.score === "number" && Number.isFinite(raw.score)
        ? clampScore(raw.score)
        : Math.round((dimensions.technical + dimensions.clarity + dimensions.structure + dimensions.relevance) / 4),
      dimensions,
      summary: raw.summary.trim(),
      strengths: raw.strengths.map((s) => s.trim()).filter(Boolean).slice(0, 4),
      improvements: raw.improvements.map((s) => s.trim()).filter(Boolean).slice(0, 4),
      nextStep: raw.nextStep.trim(),
      sampleAnswer: typeof raw.sampleAnswer === "string" && raw.sampleAnswer.trim() ? raw.sampleAnswer.trim() : undefined,
      evaluatedAt: typeof raw.evaluatedAt === "string" ? raw.evaluatedAt : undefined,
      source: "ai",
    };
  } catch {
    return null;
  }
}

export function getScoreLabel(score: number): { label: string; tone: "emerald" | "blue" | "amber" | "rose" } {
  if (score >= 85) return { label: "Excellent", tone: "emerald" };
  if (score >= 70) return { label: "Strong", tone: "blue" };
  if (score >= 55) return { label: "Developing", tone: "amber" };
  return { label: "Needs focus", tone: "rose" };
}

export function getStatusLabel(status: string | null | undefined): { label: string; tone: "emerald" | "blue" | "slate" } {
  const normalized = normalizeStatus(status);
  if (normalized === "completed") return { label: "Completed", tone: "emerald" };
  if (normalized === "in_progress") return { label: "In progress", tone: "blue" };
  return { label: "Not started", tone: "slate" };
}

export function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatShortDate(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
