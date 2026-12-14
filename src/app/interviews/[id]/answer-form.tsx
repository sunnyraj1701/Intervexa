"use client";

import { type FormEvent, useState } from "react";

export default function AnswerForm({ questionId, initialAnswer }: { questionId: string; initialAnswer: string }) {
  const [answer, setAnswer] = useState(initialAnswer);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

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
      setMessage("Answer saved.");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="answer-form" onSubmit={handleSubmit}>
      <label htmlFor={`answer-${questionId}`}>Your answer</label>
      <textarea id={`answer-${questionId}`} value={answer} onChange={(event) => setAnswer(event.target.value)} maxLength={10000} rows={5} placeholder="Write your response here..." />
      <div className="answer-form-footer">
        <span>{answer.length.toLocaleString()} / 10,000</span>
        <button className="answer-save" type="submit" disabled={saving || !answer.trim()}>{saving ? "Saving..." : "Save answer"}</button>
      </div>
      {message && <p className="answer-status" role="status">{message}</p>}
      {error && <p className="auth-error" role="alert">{error}</p>}
    </form>
  );
}