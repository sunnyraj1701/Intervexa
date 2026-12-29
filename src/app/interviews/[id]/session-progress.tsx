"use client";

import { useEffect, useState } from "react";

type AnswerSavedEvent = CustomEvent<{ questionId: string; saved: boolean }>;

export default function SessionProgress({ total, initialAnsweredIds }: { total: number; initialAnsweredIds: string[] }) {
  const [answeredIds, setAnsweredIds] = useState(() => new Set(initialAnsweredIds));

  useEffect(() => {
    function handleAnswerSaved(event: Event) {
      const { questionId, saved } = (event as AnswerSavedEvent).detail;
      setAnsweredIds((current) => {
        const next = new Set(current);
        if (saved) next.add(questionId);
        else next.delete(questionId);
        return next;
      });
    }

    window.addEventListener("interview-answer-saved", handleAnswerSaved);
    return () => window.removeEventListener("interview-answer-saved", handleAnswerSaved);
  }, []);

  const answered = Math.min(answeredIds.size, total);
  const complete = total > 0 && answered === total;
  const percentage = total ? Math.round((answered / total) * 100) : 0;

  return (
    <section className={`session-progress${complete ? " session-progress-complete" : ""}`} aria-label="Session progress">
      <div className="session-progress-heading">
        <div>
          <span className="question-index">YOUR PROGRESS</span>
          <p>{complete ? "All questions answered" : `${answered} of ${total} questions answered`}</p>
        </div>
        <strong>{percentage}%</strong>
      </div>
      <div className="session-progress-track" role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={total} aria-valuenow={answered}>
        <span style={{ width: `${percentage}%` }} />
      </div>
      {complete && <p className="session-complete-message" role="status">Nice work. Your answers are saved, and you can revisit this session any time.</p>}
    </section>
  );
}
