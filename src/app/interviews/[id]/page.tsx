import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { isUuid } from "@/lib/types";
import AppShell from "@/components/app-shell";
import InterviewStudio from "./interview-studio";

export const dynamic = "force-dynamic";

export default async function InterviewPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  if (!isUuid(id)) notFound();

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
            },
          },
        },
      },
    },
  });

  if (!interview) notFound();

  return (
    <AppShell user={user}>
      <InterviewStudio
        interview={{
          id: interview.id,
          role: interview.role,
          status: interview.status,
          score: interview.score !== null ? Number(interview.score) : null,
          createdAt: interview.created_at ? interview.created_at.toISOString() : new Date().toISOString(),
        }}
        questions={interview.questions.map((item) => ({
          id: item.id,
          question: item.question,
          difficulty: item.difficulty,
          answer: item.answers?.answer ?? "",
          feedbackRaw: item.answers?.feedback ?? null,
        }))}
      />
    </AppShell>
  );
}
