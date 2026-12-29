import { getCurrentUser } from "@/lib/auth";
import { evaluateInterviewAnswer } from "@/lib/gemini";
import { recalculateInterviewState } from "@/lib/interview-service";
import prisma from "@/lib/prisma";
import { isUuid, normalizeDifficulty, parseFeedback } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Please sign in to request feedback." }, { status: 401 });
  }

  const { id } = await params;
  if (!isUuid(id)) {
    return Response.json({ error: "Question not found." }, { status: 404 });
  }

  let regenerate = false;
  try {
    const body = (await request.json()) as { regenerate?: unknown };
    regenerate = body?.regenerate === true;
  } catch {
    regenerate = false;
  }

  try {
    const question = await prisma.questions.findFirst({
      where: { id, interviews: { user_id: user.id } },
      select: {
        id: true,
        interview_id: true,
        question: true,
        difficulty: true,
        interviews: { select: { role: true } },
        answers: { select: { answer: true, feedback: true } },
      },
    });
    if (!question) {
      return Response.json({ error: "Question not found." }, { status: 404 });
    }

    const answer = question.answers?.answer?.trim();
    if (!answer) {
      return Response.json({ error: "Save your answer before requesting feedback." }, { status: 400 });
    }

    if (!regenerate) {
      const existingFeedback = parseFeedback(question.answers?.feedback);
      if (existingFeedback) {
        const interviewState = await recalculateInterviewState(question.interview_id);
        return Response.json({ feedback: existingFeedback, interviewState, cached: true });
      }
    }

    const evaluation = await evaluateInterviewAnswer({
      role: question.interviews.role,
      question: question.question,
      difficulty: normalizeDifficulty(question.difficulty),
      answer,
    });

    if (!evaluation.ok) {
      return Response.json({ error: evaluation.error }, { status: evaluation.status });
    }

    const saved = await prisma.answers.updateMany({
      where: { question_id: id, answer },
      data: { feedback: JSON.stringify(evaluation.feedback) },
    });

    if (!saved.count) {
      return Response.json(
        { error: "Your answer changed while feedback was being prepared. Save it and try again." },
        { status: 409 }
      );
    }

    const interviewState = await recalculateInterviewState(question.interview_id);
    return Response.json({ feedback: evaluation.feedback, interviewState, cached: false });
  } catch (error) {
    console.error("Feedback generation failed", error);
    return Response.json({ error: "Feedback could not be generated right now. Please try again." }, { status: 502 });
  }
}
