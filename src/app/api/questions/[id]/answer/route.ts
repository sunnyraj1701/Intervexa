import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please sign in to save your answer." }, { status: 401 });

  let body: { answer?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Please enter an answer before saving." }, { status: 400 });
  }

  const answer = typeof body.answer === "string" ? body.answer.trim() : "";
  if (!answer || answer.length > 10000) {
    return Response.json({ error: "Your answer must be between 1 and 10,000 characters." }, { status: 400 });
  }

  const { id } = await params;
  try {
    const question = await prisma.questions.findFirst({
      where: { id, interviews: { user_id: user.id } },
      select: { id: true },
    });
    if (!question) return Response.json({ error: "Question not found." }, { status: 404 });

    await prisma.answers.upsert({
      where: { question_id: question.id },
      update: { answer, feedback: null },
      create: { question_id: question.id, answer },
    });
    return Response.json({ saved: true });
  } catch (error) {
    console.error("Answer save failed", error);
    return Response.json({ error: "We could not save your answer right now." }, { status: 500 });
  }
}