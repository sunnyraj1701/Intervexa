import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import LogoutButton from "./logout-button";
import NewInterviewForm from "./new-interview-form";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const interviews = await prisma.interviews.findMany({
    where: { user_id: user.id },
    orderBy: { created_at: "desc" },
    take: 8,
    include: { _count: { select: { questions: true } } },
  });

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link className="auth-brand" href="/">
          <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
          <span>intervexa</span>
        </Link>
        <LogoutButton />
      </header>
      <section className="dashboard-content">
        <p className="auth-kicker">YOUR PRACTICE SPACE</p>
        <h1>Welcome, {user.name.split(" ")[0]}.</h1>
        <p>You’re signed in as {user.email}. Choose a role and we’ll get your practice started.</p>
        <div className="dashboard-panel">
          <h2>Start a practice session</h2>
          <p>Get five interview questions and practice at your own pace.</p>
          <NewInterviewForm />
        </div>
        <section className="interview-history" aria-labelledby="history-title">
          <div className="history-heading">
            <div><p className="auth-kicker">KEEP YOUR MOMENTUM</p><h2 id="history-title">Your sessions</h2></div>
          </div>
          {interviews.length ? (
            <div className="interview-list">
              {interviews.map((interview) => (
                <Link className="interview-list-item" href={`/interviews/${interview.id}`} key={interview.id}>
                  <span className="dashboard-icon" aria-hidden="true">✦</span>
                  <span className="interview-list-copy"><strong>{interview.role}</strong><span>{interview._count.questions} questions · {interview.created_at?.toLocaleDateString()}</span></span>
                  <span className="interview-list-arrow" aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          ) : <p className="empty-history">Your sessions will appear here once you start practicing.</p>}
        </section>
      </section>
    </main>
  );
}
