import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { isUuid } from "@/lib/types";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Please sign in to view this session." }, { status: 401 });
  }

  const { id } = await params;
  if (!isUuid(id)) {
    return Response.json({ error: "Interview session not found." }, { status: 404 });
  }

  try {
    const interview = await prisma.interviews.findFirst({
      where: { id, user_id: user.id },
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

    if (!interview) {
      return Response.json({ error: "Interview session not found." }, { status: 404 });
    }

    return Response.json({
      interview: {
        ...interview,
        score: interview.score !== null ? Number(interview.score) : null,
      },
    });
  } catch (error) {
    console.error("Interview fetch failed", error);
    return Response.json({ error: "Could not load this interview session." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Please sign in to delete this session." }, { status: 401 });
  }

  const { id } = await params;
  if (!isUuid(id)) {
    return Response.json({ error: "Interview session not found." }, { status: 404 });
  }

  try {
    const deleted = await prisma.interviews.deleteMany({
      where: { id, user_id: user.id },
    });

    if (!deleted.count) {
      return Response.json({ error: "Interview session not found." }, { status: 404 });
    }

    return Response.json({ deleted: true });
  } catch (error) {
    console.error("Interview deletion failed", error);
    return Response.json({ error: "Could not delete this interview session right now." }, { status: 500 });
  }
}
