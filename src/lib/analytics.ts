import prisma from "@/lib/prisma";
import {
  formatShortDate,
  normalizeDifficulty,
  normalizeStatus,
  parseFeedback,
  type FeedbackDimensions,
} from "@/lib/types";

export type TrendPoint = {
  id: string;
  label: string;
  role: string;
  date: string;
  score: number;
};

export type RoleBreakdown = {
  role: string;
  sessions: number;
  answeredQuestions: number;
  totalQuestions: number;
  averageScore: number | null;
};

export type DifficultyBreakdown = {
  difficulty: "easy" | "medium" | "hard";
  count: number;
  evaluated: number;
  averageScore: number | null;
};

export type RecentSessionSummary = {
  id: string;
  role: string;
  status: "pending" | "in_progress" | "completed";
  score: number | null;
  totalQuestions: number;
  answeredQuestions: number;
  evaluatedQuestions: number;
  createdAt: string;
  difficulties: string[];
};

export type UserAnalytics = {
  totalSessions: number;
  completedSessions: number;
  inProgressSessions: number;
  totalQuestions: number;
  answeredQuestions: number;
  evaluatedAnswers: number;
  averageScore: number | null;
  bestScore: number | null;
  latestScore: number | null;
  scoreDelta: number | null;
  dimensions: FeedbackDimensions | null;
  trend: TrendPoint[];
  roleBreakdown: RoleBreakdown[];
  difficultyBreakdown: DifficultyBreakdown[];
  topStrengths: string[];
  topImprovements: string[];
  sessions: RecentSessionSummary[];
};

export async function getUserAnalytics(userId: string): Promise<UserAnalytics> {
  const interviews = await prisma.interviews.findMany({
    where: { user_id: userId },
    orderBy: { created_at: "desc" },
    include: {
      questions: {
        orderBy: { created_at: "asc" },
        include: {
          answers: {
            select: {
              answer: true,
              feedback: true,
              created_at: true,
            },
          },
        },
      },
    },
  });

  let completedSessions = 0;
  let inProgressSessions = 0;
  let totalQuestions = 0;
  let answeredQuestions = 0;
  let evaluatedAnswers = 0;

  const allScores: number[] = [];
  const dimTotals = { technical: 0, clarity: 0, structure: 0, relevance: 0 };
  const roleMap = new Map<string, { sessions: number; answered: number; total: number; scores: number[] }>();
  const diffMap = new Map<"easy" | "medium" | "hard", { count: number; evaluated: number; scores: number[] }>([
    ["easy", { count: 0, evaluated: 0, scores: [] }],
    ["medium", { count: 0, evaluated: 0, scores: [] }],
    ["hard", { count: 0, evaluated: 0, scores: [] }],
  ]);

  const strengthsList: string[] = [];
  const improvementsList: string[] = [];
  const trendRaw: TrendPoint[] = [];

  const sessions: RecentSessionSummary[] = interviews.map((interview) => {
    const qTotal = interview.questions.length;
    let qAnswered = 0;
    let qEvaluated = 0;
    const sessionScores: number[] = [];
    const diffSet = new Set<string>();

    for (const q of interview.questions) {
      const diff = normalizeDifficulty(q.difficulty);
      diffSet.add(diff);
      const bucket = diffMap.get(diff)!;
      bucket.count += 1;

      if (q.answers?.answer?.trim()) {
        qAnswered += 1;
      }
      const feedback = parseFeedback(q.answers?.feedback);
      if (feedback) {
        qEvaluated += 1;
        evaluatedAnswers += 1;
        sessionScores.push(feedback.score);
        allScores.push(feedback.score);
        bucket.evaluated += 1;
        bucket.scores.push(feedback.score);

        dimTotals.technical += feedback.dimensions.technical;
        dimTotals.clarity += feedback.dimensions.clarity;
        dimTotals.structure += feedback.dimensions.structure;
        dimTotals.relevance += feedback.dimensions.relevance;

        strengthsList.push(...feedback.strengths);
        improvementsList.push(...feedback.improvements);
      }
    }

    totalQuestions += qTotal;
    answeredQuestions += qAnswered;

    const derivedStatus =
      qTotal > 0 && qAnswered === qTotal
        ? "completed"
        : qAnswered > 0
          ? "in_progress"
          : normalizeStatus(interview.status);

    if (derivedStatus === "completed") completedSessions += 1;
    else if (derivedStatus === "in_progress") inProgressSessions += 1;

    const computedScore =
      sessionScores.length > 0
        ? Math.round(sessionScores.reduce((sum, s) => sum + s, 0) / sessionScores.length)
        : interview.score !== null && interview.score !== undefined
          ? Math.round(Number(interview.score))
          : null;

    const createdAtIso = interview.created_at ? interview.created_at.toISOString() : new Date().toISOString();

    if (computedScore !== null) {
      trendRaw.push({
        id: interview.id,
        label: formatShortDate(interview.created_at).replace(/,\s*\d{4}$/, ""),
        role: interview.role,
        date: formatShortDate(interview.created_at),
        score: computedScore,
      });
    }

    const roleKey = interview.role.trim();
    const roleEntry = roleMap.get(roleKey) ?? { sessions: 0, answered: 0, total: 0, scores: [] };
    roleEntry.sessions += 1;
    roleEntry.answered += qAnswered;
    roleEntry.total += qTotal;
    if (computedScore !== null) roleEntry.scores.push(computedScore);
    roleMap.set(roleKey, roleEntry);

    return {
      id: interview.id,
      role: interview.role,
      status: derivedStatus,
      score: computedScore,
      totalQuestions: qTotal,
      answeredQuestions: qAnswered,
      evaluatedQuestions: qEvaluated,
      createdAt: createdAtIso,
      difficulties: Array.from(diffSet),
    };
  });

  // Reverse so trend is oldest -> newest
  const trend = trendRaw.reverse().slice(-12);

  const averageScore =
    allScores.length > 0
      ? Math.round(allScores.reduce((sum, s) => sum + s, 0) / allScores.length)
      : null;

  const bestScore = allScores.length > 0 ? Math.max(...allScores) : null;
  const latestScore = trend.length > 0 ? trend[trend.length - 1].score : null;
  const previousScore = trend.length > 1 ? trend[trend.length - 2].score : null;
  const scoreDelta =
    latestScore !== null && previousScore !== null ? latestScore - previousScore : null;

  const dimensions: FeedbackDimensions | null =
    evaluatedAnswers > 0
      ? {
          technical: Math.round(dimTotals.technical / evaluatedAnswers),
          clarity: Math.round(dimTotals.clarity / evaluatedAnswers),
          structure: Math.round(dimTotals.structure / evaluatedAnswers),
          relevance: Math.round(dimTotals.relevance / evaluatedAnswers),
        }
      : null;

  const roleBreakdown: RoleBreakdown[] = Array.from(roleMap.entries())
    .map(([role, data]) => ({
      role,
      sessions: data.sessions,
      answeredQuestions: data.answered,
      totalQuestions: data.total,
      averageScore:
        data.scores.length > 0
          ? Math.round(data.scores.reduce((sum, s) => sum + s, 0) / data.scores.length)
          : null,
    }))
    .sort((a, b) => b.sessions - a.sessions);

  const difficultyBreakdown: DifficultyBreakdown[] = (["easy", "medium", "hard"] as const).map(
    (difficulty) => {
      const data = diffMap.get(difficulty)!;
      return {
        difficulty,
        count: data.count,
        evaluated: data.evaluated,
        averageScore:
          data.scores.length > 0
            ? Math.round(data.scores.reduce((sum, s) => sum + s, 0) / data.scores.length)
            : null,
      };
    }
  );

  // Deduplicate keeping most recent unique coaching insights
  const uniqueStrings = (items: string[], limit: number) => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of items) {
      const key = item.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(item.trim());
      if (out.length >= limit) break;
    }
    return out;
  };

  return {
    totalSessions: interviews.length,
    completedSessions,
    inProgressSessions,
    totalQuestions,
    answeredQuestions,
    evaluatedAnswers,
    averageScore,
    bestScore,
    latestScore,
    scoreDelta,
    dimensions,
    trend,
    roleBreakdown,
    difficultyBreakdown,
    topStrengths: uniqueStrings(strengthsList, 4),
    topImprovements: uniqueStrings(improvementsList, 4),
    sessions,
  };
}
