import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { parseFeedback } from "@/lib/types";
import LandingContent from "@/components/landing/landing-content";

export const dynamic = "force-dynamic";

async function loadPlatformStats() {
  try {
    const [interviewCount, scoredAnswers] = await Promise.all([
      prisma.interviews.count(),
      prisma.answers.findMany({
        where: { feedback: { not: null } },
        select: { feedback: true },
        take: 200,
      }),
    ]);

    const scores = scoredAnswers
      .map((row) => parseFeedback(row.feedback)?.score)
      .filter((score): score is number => typeof score === "number");

    const averageScore =
      scores.length > 0
        ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
        : null;

    return {
      interviewsPracticed: interviewCount,
      averageScore,
      skillsImproved: scores.length,
      isLiveDbData: true,
    };
  } catch {
    return {
      interviewsPracticed: 0,
      averageScore: null,
      skillsImproved: 0,
      isLiveDbData: false,
    };
  }
}

export default async function Home() {
  const [user, stats] = await Promise.all([
    getCurrentUser().catch(() => null),
    loadPlatformStats(),
  ]);

  return <LandingContent isSignedIn={Boolean(user)} stats={stats} />;
}
