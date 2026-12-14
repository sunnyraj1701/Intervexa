import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const runtime = "nodejs";

type CoachingFeedback = {
  summary: string;
  strengths: string[];
  improvements: string[];
  nextStep: string;
};

type ResponsesPayload = {
  output?: Array<{
    content?: Array<{ type?: string; text?: string }>;
  }>;
};

const feedbackSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    summary: { type: "string" },
    strengths: { type: "array", items: { type: "string" } },
    improvements: { type: "array", items: { type: "string" } },
    nextStep: { type: "string" },
  },
  required: ["summary", "strengths", "improvements", "nextStep"],
};

function parseFeedback(value: string): CoachingFeedback | null {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object") return null;
    const feedback = parsed as Partial<CoachingFeedback>;
    if (
      typeof feedback.summary !== "string" ||
      !Array.isArray(feedback.strengths) ||
      !feedback.strengths.every((item) => typeof item === "string") ||
      !Array.isArray(feedback.improvements) ||
      !feedback.improvements.every((item) => typeof item === "string") ||
      typeof feedback.nextStep !== "string"
    ) return null;
    return feedback as CoachingFeedback;
  } catch {
    return null;
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  void request;
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please sign in to request feedback." }, { status: 401 });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "AI feedback is not configured yet. Add OPENAI_API_KEY to your environment." }, { status: 503 });
  }

  const { id } = await params;
  try {
    const question = await prisma.questions.findFirst({
      where: { id, interviews: { user_id: user.id } },
      select: {
        question: true,
        interviews: { select: { role: true } },
        answers: { select: { answer: true, feedback: true } },
      },
    });
    if (!question) return Response.json({ error: "Question not found." }, { status: 404 });
    const answer = question.answers?.answer?.trim();
    if (!answer) return Response.json({ error: "Save your answer before requesting feedback." }, { status: 400 });

    const existingFeedback = question.answers?.feedback && parseFeedback(question.answers.feedback);
    if (existingFeedback) return Response.json({ feedback: existingFeedback });

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(45000),
      body: JSON.stringify({
        model: process.env.OPENAI_FEEDBACK_MODEL || "gpt-6-luna",
        store: false,
        input: [
          {
            role: "developer",
            content: "You are a thoughtful interview coach. Assess only the information in the candidate's response. Do not invent details or reward unsupported claims. Be specific, concise, fair, and encouraging. Return a short summary, two or three strengths, two or three improvements, and one practical next step. The response must be valid JSON matching the requested schema.",
          },
          {
            role: "user",
            content: JSON.stringify({ role: question.interviews.role, question: question.question, answer }),
          },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "interview_feedback",
            strict: true,
            schema: feedbackSchema,
          },
        },
        max_output_tokens: 500,
      }),
    });

    if (!response.ok) {
      console.error("OpenAI feedback request failed", { status: response.status });
      return Response.json({ error: "Feedback could not be generated right now. Please try again." }, { status: 502 });
    }

    const payload = await response.json() as ResponsesPayload;
    const outputText = payload.output
      ?.flatMap((item) => item.content ?? [])
      .find((item) => item.type === "output_text")?.text;
    if (!outputText) {
      return Response.json({ error: "The coach could not create feedback for this answer. Please try again." }, { status: 502 });
    }

    const feedback = parseFeedback(outputText);
    if (!feedback) {
      return Response.json({ error: "The coach returned feedback in an unexpected format. Please try again." }, { status: 502 });
    }

    const saved = await prisma.answers.updateMany({
      where: { question_id: id, answer },
      data: { feedback: JSON.stringify(feedback) },
    });
    if (!saved.count) {
      return Response.json({ error: "Your answer changed while feedback was being prepared. Save it and try again." }, { status: 409 });
    }

    return Response.json({ feedback });
  } catch (error) {
    console.error("Feedback generation failed", error);
    return Response.json({ error: "Feedback could not be generated right now. Please try again." }, { status: 502 });
  }
}