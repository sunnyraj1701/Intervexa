import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const runtime = "nodejs";

type CoachingFeedback = {
  summary: string;
  strengths: string[];
  improvements: string[];
  nextStep: string;
};

type GeminiPayload = {
  promptFeedback?: { blockReason?: string };
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
};

type GeminiErrorPayload = { error?: { message?: string } };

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

const geminiFeedbackSchema = {
  type: "object",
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

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "AI feedback is not configured yet. Add GEMINI_API_KEY to your environment." }, { status: 503 });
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

    const instruction = "You are a thoughtful interview coach. Assess only the information in the candidate's response. Do not invent details or reward unsupported claims. Be specific, concise, fair, and encouraging. Return a short summary, two or three strengths, two or three improvements, and one practical next step. Return only JSON matching the requested schema.";
    const input = JSON.stringify({ role: question.interviews.role, question: question.question, answer });
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(process.env.GEMINI_FEEDBACK_MODEL || "gemini-3.8-flash")}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": apiKey, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(45000),
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: `${instruction}\n\nInterview details:\n${input}` }] }],
        generationConfig: { responseMimeType: "application/json", responseSchema: geminiFeedbackSchema, maxOutputTokens: 500 },
      }),
    });

    if (!response.ok) {
      const providerError = (await response.text()).slice(0, 1000);
      console.error("Gemini feedback request failed", { status: response.status, providerError });
      let providerMessage = "";
      try {
        providerMessage = (JSON.parse(providerError) as GeminiErrorPayload).error?.message ?? "";
      } catch {
        providerMessage = providerError;
      }
      const detail = providerMessage ? ` Details: ${providerMessage.slice(0, 300)}` : "";
      const error = response.status === 401 || response.status === 403
        ? `Gemini rejected the API key. Check GEMINI_API_KEY in your environment and restart the app.${detail}`
        : response.status === 429
          ? `Gemini rate limit or usage limit reached. Check your Gemini account limits and try again.${detail}`
          : response.status === 400
            ? `Gemini rejected the feedback request. Check GEMINI_FEEDBACK_MODEL.${detail}`
            : `Gemini feedback request failed (HTTP ${response.status}).${detail}`;
      return Response.json({ error }, { status: 502 });
    }

    const payload = await response.json() as GeminiPayload;
    const candidate = payload.candidates?.[0];
    const outputText = candidate?.content?.parts?.map((part) => part.text ?? "").join("");
    if (!outputText) {
      const reason = candidate?.finishReason || payload.promptFeedback?.blockReason;
      return Response.json({ error: reason ? `Gemini did not return feedback (${reason}). Try editing your answer and request feedback again.` : "Gemini returned an empty response. Please try again." }, { status: 502 });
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
