import { getCurrentUser } from "@/lib/auth";
import { getUserAnalytics } from "@/lib/analytics";
import { generateInterviewQuestions } from "@/lib/gemini";
import prisma from "@/lib/prisma";
import { normalizeDifficulty, normalizeInterviewType } from "@/lib/types";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Please sign in to view your interviews." }, { status: 401 });
  }

  try {
    const analytics = await getUserAnalytics(user.id);
    return Response.json({ sessions: analytics.sessions });
  } catch (error) {
    console.error("Failed to fetch interviews", error);
    return Response.json({ error: "Could not load your interviews right now." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Please sign in to start a practice session." }, { status: 401 });
  }

  let body: {
    role?: unknown;
    type?: unknown;
    difficulty?: unknown;
    topics?: unknown;
    count?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Please choose a role to practice for." }, { status: 400 });
  }

  const role = typeof body.role === "string" ? body.role.trim() : "";
  if (role.length < 2 || role.length > 100) {
    return Response.json({ error: "Role must be between 2 and 100 characters." }, { status: 400 });
  }

  const type = normalizeInterviewType(body.type);
  const difficulty = normalizeDifficulty(body.difficulty);
  const topics = typeof body.topics === "string" ? body.topics.trim().slice(0, 240) : "";
  const rawCount = typeof body.count === "number" ? body.count : Number(body.count);
  const count = Number.isFinite(rawCount) ? Math.max(3, Math.min(8, Math.round(rawCount))) : 5;

  try {
    const generated = await generateInterviewQuestions({
      role,
      type,
      difficulty,
      topics,
      count,
    });

    const interview = await prisma.interviews.create({
      data: {
        role,
        status: "pending",
        users: { connect: { id: user.id } },
        questions: {
          create: generated.questions.map((item) => ({
            question: item.question,
            difficulty: item.difficulty,
          })),
        },
      },
      select: {
        id: true,
        role: true,
        status: true,
        created_at: true,
      },
    });

    return Response.json(
      {
        interview,
        questionSource: generated.source,
        notice: generated.notice ?? null,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Interview creation failed", error);
    return Response.json({ error: "We couldn’t start your practice session right now." }, { status: 500 });
  }
}
