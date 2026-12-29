import { getCuratedQuestions } from "@/lib/interview-questions";
import {
  clampScore,
  normalizeDifficulty,
  parseFeedback,
  type CoachingFeedback,
  type Difficulty,
  type GeneratedQuestion,
  type InterviewType,
} from "@/lib/types";

type GeminiResponse = {
  promptFeedback?: { blockReason?: string };
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
};

type GeminiErrorResponse = {
  error?: { message?: string };
};

const questionGenerationSchema = {
  type: "object",
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          difficulty: { type: "string", enum: ["easy", "medium", "hard"] },
        },
        required: ["question", "difficulty"],
      },
    },
  },
  required: ["questions"],
};

const evaluationSchema = {
  type: "object",
  properties: {
    score: { type: "integer" },
    dimensions: {
      type: "object",
      properties: {
        technical: { type: "integer" },
        clarity: { type: "integer" },
        structure: { type: "integer" },
        relevance: { type: "integer" },
      },
      required: ["technical", "clarity", "structure", "relevance"],
    },
    summary: { type: "string" },
    strengths: { type: "array", items: { type: "string" } },
    improvements: { type: "array", items: { type: "string" } },
    nextStep: { type: "string" },
    sampleAnswer: { type: "string" },
  },
  required: ["score", "dimensions", "summary", "strengths", "improvements", "nextStep", "sampleAnswer"],
};

function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_FEEDBACK_MODEL?.trim() || "gemini-3.8-flash";
  return { apiKey, model };
}

function stripJsonFences(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith("```")) {
    return trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }
  return trimmed;
}

async function callGeminiJson({
  prompt,
  responseSchema,
  maxOutputTokens = 2048,
  temperature = 0.6,
  timeoutMs = 45000,
}: {
  prompt: string;
  responseSchema: Record<string, unknown>;
  maxOutputTokens?: number;
  temperature?: number;
  timeoutMs?: number;
}): Promise<{ ok: true; text: string } | { ok: false; status: number; error: string }> {
  const { apiKey, model } = getGeminiConfig();
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      error: "AI coaching is not configured yet. Add GEMINI_API_KEY to your environment.",
    };
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "x-goog-api-key": apiKey,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(timeoutMs),
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema,
            maxOutputTokens,
            temperature,
          },
        }),
      }
    );

    if (!response.ok) {
      const providerText = (await response.text()).slice(0, 1000);
      console.error("Gemini API request failed", { status: response.status, providerText });
      let providerMessage = "";
      try {
        providerMessage = (JSON.parse(providerText) as GeminiErrorResponse).error?.message ?? "";
      } catch {
        providerMessage = providerText;
      }
      const detail = providerMessage ? ` (${providerMessage.slice(0, 220)})` : "";
      const error =
        response.status === 401 || response.status === 403
          ? `Gemini rejected the API key. Check GEMINI_API_KEY and restart the server.${detail}`
          : response.status === 429
            ? `Gemini rate limit reached. Please wait a moment and try again.${detail}`
            : response.status === 400 || response.status === 404
              ? `Gemini rejected the request for model "${model}". Check GEMINI_FEEDBACK_MODEL.${detail}`
              : `Gemini request failed (HTTP ${response.status}).${detail}`;
      return { ok: false, status: 502, error };
    }

    const payload = (await response.json()) as GeminiResponse;
    const candidate = payload.candidates?.[0];
    const rawText = candidate?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
    if (!rawText.trim()) {
      const reason = candidate?.finishReason || payload.promptFeedback?.blockReason;
      return {
        ok: false,
        status: 502,
        error: reason
          ? `AI did not return a response (${reason}). Please try again.`
          : "AI returned an empty response. Please try again.",
      };
    }

    return { ok: true, text: stripJsonFences(rawText) };
  } catch (error) {
    console.error("Gemini network/timeout failure", error);
    return {
      ok: false,
      status: 502,
      error: "Could not reach the AI coach right now. Please try again.",
    };
  }
}

export async function generateInterviewQuestions({
  role,
  type,
  difficulty,
  topics,
  count,
}: {
  role: string;
  type: InterviewType;
  difficulty: Difficulty;
  topics: string;
  count: number;
}): Promise<{ questions: GeneratedQuestion[]; source: "ai" | "curated"; notice?: string }> {
  const safeCount = Math.max(3, Math.min(8, Math.round(count)));
  const focusClause = topics.trim()
    ? `Focus specifically on these topics/skills where natural: ${topics.trim()}.`
    : "Cover the core real-world skills expected for this role.";

  const typeClause =
    type === "technical"
      ? "Every question should test practical technical depth, architecture, debugging, or applied problem-solving."
      : type === "behavioral"
        ? "Every question should be behavioral/situational, ideal for STAR-method storytelling."
        : "Include a balanced mix of practical technical questions and behavioral/situational questions.";

  const prompt = [
    "You are a senior hiring manager designing a realistic mock interview.",
    `Target role: ${role}`,
    `Interview type: ${type}`,
    `Difficulty target: ${difficulty}`,
    `Number of questions: ${safeCount}`,
    typeClause,
    focusClause,
    "Rules:",
    "- Write crisp, natural interview prompts a real interviewer would ask out loud.",
    "- Keep each question under 35 words, clear, specific, and distinct from the others.",
    "- Do not include numbering prefixes or answer hints.",
    "- Return strictly valid JSON matching the requested schema.",
  ].join("\n");

  const result = await callGeminiJson({
    prompt,
    responseSchema: questionGenerationSchema,
    maxOutputTokens: 1600,
    temperature: 0.7,
    timeoutMs: 20000,
  });

  if (result.ok) {
    try {
      const parsed = JSON.parse(result.text) as { questions?: unknown };
      if (Array.isArray(parsed.questions)) {
        const cleaned = parsed.questions
          .filter((item): item is { question: string; difficulty?: string } =>
            Boolean(item && typeof item === "object" && typeof (item as { question?: unknown }).question === "string")
          )
          .map((item) => ({
            question: item.question.trim().replace(/^\d+[.)]\s*/, ""),
            difficulty: normalizeDifficulty(item.difficulty ?? difficulty),
          }))
          .filter((item) => item.question.length >= 12 && item.question.length <= 500)
          .slice(0, safeCount);

        if (cleaned.length >= Math.min(3, safeCount)) {
          return { questions: cleaned, source: "ai" };
        }
      }
    } catch {
      console.error("Failed to parse Gemini generated questions JSON");
    }
  }

  return {
    questions: getCuratedQuestions({ role, type, difficulty, topics, count: safeCount }),
    source: "curated",
    notice: "Started with our curated role-specific question set while AI generation was unavailable.",
  };
}

export async function evaluateInterviewAnswer({
  role,
  question,
  difficulty,
  answer,
}: {
  role: string;
  question: string;
  difficulty: string;
  answer: string;
}): Promise<{ ok: true; feedback: CoachingFeedback } | { ok: false; status: number; error: string }> {
  const prompt = [
    "You are a candid, encouraging senior interview coach evaluating a candidate's mock interview response.",
    "Assess ONLY what is present in the candidate's answer. Never invent experience or reward vague buzzwords.",
    "Scoring rubric (integers from 0 to 100):",
    "- technical: depth, accuracy, concrete reasoning, tradeoffs, or domain substance.",
    "- clarity: conciseness, readability, and directness of communication.",
    "- structure: logical flow (e.g., Context/Situation -> Action -> Result or problem -> approach -> tradeoff).",
    "- relevance: how squarely the response answers the exact prompt asked.",
    "- score: holistic weighted score from 0 to 100 (be honest and calibrated: brief/vague answers should score 30-55; solid answers 65-80; exceptional concrete answers 85-96).",
    "Also provide:",
    "- summary: 1-2 crisp sentences capturing overall quality.",
    "- strengths: 2 to 3 specific things that worked well.",
    "- improvements: 2 to 3 specific, actionable gaps to address.",
    "- nextStep: 1 concrete drill or rewrite suggestion for the next attempt.",
    "- sampleAnswer: a concise, realistic 3-5 sentence example of a stronger response tailored to the question (marked as inspiration).",
    "Return strictly valid JSON matching the schema.",
    "",
    `Interview context:\n${JSON.stringify({ role, difficulty, question, answer })}`,
  ].join("\n");

  const result = await callGeminiJson({
    prompt,
    responseSchema: evaluationSchema,
    maxOutputTokens: 2048,
    temperature: 0.35,
    timeoutMs: 45000,
  });

  if (!result.ok) {
    return result;
  }

  const parsed = parseFeedback(result.text);
  if (!parsed) {
    return {
      ok: false,
      status: 502,
      error: "The AI coach returned feedback in an unexpected format. Please try again.",
    };
  }

  const enriched: CoachingFeedback = {
    ...parsed,
    score: clampScore(parsed.score),
    dimensions: {
      technical: clampScore(parsed.dimensions.technical, parsed.score),
      clarity: clampScore(parsed.dimensions.clarity, parsed.score),
      structure: clampScore(parsed.dimensions.structure, parsed.score),
      relevance: clampScore(parsed.dimensions.relevance, parsed.score),
    },
    evaluatedAt: new Date().toISOString(),
    source: "ai",
  };

  return { ok: true, feedback: enriched };
}
