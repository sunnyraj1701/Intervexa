"use client";

import { type FormEvent, useState } from "react";

type CoachingFeedback = {
  summary: string;
  strengths: string[];
  improvements: string[];
  nextStep: string;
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

export default function AnswerForm({ questionId, initialAnswer, initialFeedback }: { questionId: string; initialAnswer: string; initialFeedback: string }) {
  const [answer, setAnswer] = useState(initialAnswer);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState<CoachingFeedback | null>(() => parseFeedback(initialFeedback));
  const [saved, setSaved] = useState(Boolean(initialAnswer.trim()));
  const [saving, setSaving] = useState(false);
  const [requestingFeedback, setRequestingFeedback] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch(`/api/questions/${questionId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Could not save your answer.");
        return;
      }
      setSaved(true);
      window.dispatchEvent(new CustomEvent("interview-answer-saved", { detail: { questionId, saved: true } }));
      setFeedback(null);
      setMessage("Answer saved.");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function requestFeedback() {
    setRequestingFeedback(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch(`/api/questions/${questionId}/feedback`, { method: "POST" });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Could not generate feedback.");
        return;
      }
      setFeedback(result.feedback as CoachingFeedback);
      setMessage("Feedback ready.");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setRequestingFeedback(false);
    }
  }

  return (
    <div className="answer-workspace">
      <form className="answer-form" onSubmit={handleSubmit}>
        <label htmlFor={`answer-${questionId}`}>Your answer</label>
        <textarea
          id={`answer-${questionId}`}
          value={answer}
          onChange={(event) => {
            setAnswer(event.target.value);
            setSaved(false);
            window.dispatchEvent(new CustomEvent("interview-answer-saved", { detail: { questionId, saved: false } }));
            setFeedback(null);
            setMessage("");
          }}
          maxLength={10000}
          rows={5}
          placeholder="Write your response here..."
        />
        <div className="answer-form-footer">
          <span>{answer.length.toLocaleString()} / 10,000</span>
          <button className="answer-save" type="submit" disabled={saving || !answer.trim()}>{saving ? "Saving..." : "Save answer"}</button>
        </div>
      </form>
      <div className="feedback-request-row">
        <p>When requested, your saved answer is sent to Gemini to generate coaching feedback.</p>
        <button className="feedback-request" type="button" onClick={requestFeedback} disabled={!saved || saving || requestingFeedback}>
          {requestingFeedback ? "Reviewing..." : feedback ? "View feedback" : "Get AI feedback"}
        </button>
      </div>
      {!saved && answer.trim() && <p className="form-hint">Save your latest answer before requesting feedback.</p>}
      {message && <p className="answer-status" role="status">{message}</p>}
      {error && <p className="auth-error" role="alert">{error}</p>}
      {feedback && (
        <section className="feedback-card" aria-label="Interview coaching feedback">
          <div className="feedback-heading"><span className="question-index">COACH FEEDBACK</span><h3>{feedback.summary}</h3></div>
          <div className="feedback-columns">
            <div><h4>What worked</h4><ul>{feedback.strengths.map((item, index) => <li key={`strength-${index}`}>{item}</li>)}</ul></div>
            <div><h4>What to improve</h4><ul>{feedback.improvements.map((item, index) => <li key={`improvement-${index}`}>{item}</li>)}</ul></div>
          </div>
          <p className="feedback-next"><strong>Try next:</strong> {feedback.nextStep}</p>
        </section>
      )}
    </div>
  );
}
