import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import LogoutButton from "@/app/dashboard/logout-button";
import AnswerForm from "./answer-form";
import SessionProgress from "./session-progress";

export const dynamic = "force-dynamic";

export default async function InterviewPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const interview = await prisma.interviews.findFirst({
    where: { id, user_id: user.id },
    include: { questions: { orderBy: { created_at: "asc" }, include: { answers: { select: { answer: true, feedback: true } } } } },
  });
  if (!interview) notFound();
  const answeredQuestionIds = interview.questions.filter((item) => item.answers?.answer?.trim()).map((item) => item.id);

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link className="auth-brand" href="/dashboard"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span><span>intervexa</span></Link>
        <LogoutButton />
      </header>
      <section className="dashboard-content session-content">
        <Link className="dashboard-home-link session-back" href="/dashboard">Back to your sessions</Link>
        <p className="auth-kicker">PRACTICE SESSION</p>
        <h1>{interview.role}</h1>
        <p>Take your time with each prompt. Your answers are saved to this session so you can return to them later.</p>
        <SessionProgress total={interview.questions.length} initialAnsweredIds={answeredQuestionIds} />
        <div className="question-list">
          {interview.questions.map((item, index) => (
            <article className="practice-question" key={item.id}>
              <span className="question-index">QUESTION {String(index + 1).padStart(2, "0")}</span>
              <h2>{item.question}</h2>
              <p>Take a moment to think about a specific example from your experience.</p>
              <AnswerForm questionId={item.id} initialAnswer={item.answers?.answer ?? ""} initialFeedback={item.answers?.feedback ?? ""} />
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
