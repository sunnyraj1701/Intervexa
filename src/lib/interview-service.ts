import prisma from "@/lib/prisma";
import { parseFeedback } from "@/lib/types";

export async function recalculateInterviewState(interviewId: string) {
  const interview = await prisma.interviews.findUnique({
    where: { id: interviewId },
    select: {
      id: true,
      questions: {
        select: {
          answers: {
            select: {
              answer: true,
              feedback: true,
            },
          },
        },
      },
    },
  });

  if (!interview) return null;

  const totalQuestions = interview.questions.length;
  let answeredCount = 0;
  const scores: number[] = [];

  for (const question of interview.questions) {
    const answerText = question.answers?.answer?.trim();
    if (answerText) {
      answeredCount += 1;
    }
    const parsed = parseFeedback(question.answers?.feedback);
    if (parsed && typeof parsed.score === "number") {
      scores.push(parsed.score);
    }
  }

  const status =
    totalQuestions > 0 && answeredCount === totalQuestions
      ? "completed"
      : answeredCount > 0
        ? "in_progress"
        : "pending";

  const averageScore =
    scores.length > 0
      ? Number((scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(2))
      : null;

  const updated = await prisma.interviews.update({
    where: { id: interviewId },
    data: {
      status,
      score: averageScore,
    },
    select: {
      id: true,
      status: true,
      score: true,
    },
  });

  return {
    id: updated.id,
    status: updated.status ?? status,
    score: updated.score ? Number(updated.score) : null,
    answeredCount,
    totalQuestions,
    evaluatedCount: scores.length,
  };
}
