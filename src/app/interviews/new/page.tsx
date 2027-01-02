import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, BookOpen, CheckCircle2, Sparkles } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import AppShell from "@/components/app-shell";
import NewInterviewForm from "@/app/dashboard/new-interview-form";

export const dynamic = "force-dynamic";

export default async function NewInterviewPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] transition hover:text-[#101820]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to overview
          </Link>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[#101820]">
            Configure a mock interview
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#64748B]">
            Tailor the role, question style, difficulty, and focus topics. Intervexa will generate realistic prompts ready for practice and instant AI evaluation.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="card-surface rounded-xl p-6 sm:p-8 lg:col-span-8">
            <NewInterviewForm />
          </section>

          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-xl border border-[#B7E7CD] bg-[#E9F8F0] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#101820]">
                <Sparkles className="h-4 w-4 text-[#008F46]" />
                How AI tailors your set
              </div>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#334155]">
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#008F46]" />
                  Matches real hiring-bar depth for your chosen role and difficulty.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#008F46]" />
                  Weaves optional skills (e.g. SQL, React, AWS) naturally into prompts.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#008F46]" />
                  Supports both Focus Mode (one prompt at a time) and All Questions view.
                </li>
              </ul>
            </div>

            <div className="card-surface rounded-xl p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#101820]">
                <BookOpen className="h-4 w-4 text-[#00B85C]" />
                Tips for higher scores
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#64748B]">
                <li>• For behavioral prompts, use <strong className="text-[#101820]">STAR</strong> (Situation, Task, Action, Result) with concrete outcomes.</li>
                <li>• For technical prompts, explain tradeoffs, edge cases, and why you rejected alternatives.</li>
                <li>• Try speaking out loud using the built-in microphone dictation button.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
