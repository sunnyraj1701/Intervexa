"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";

export default function DeleteSessionButton({
  interviewId,
  redirectAfter,
  compact = false,
}: {
  interviewId: string;
  redirectAfter?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`/api/interviews/${interviewId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        setError(payload.error ?? "Could not delete session.");
        setDeleting(false);
        return;
      }
      if (redirectAfter) {
        router.replace(redirectAfter);
      }
      router.refresh();
    } catch {
      setError("Network error. Try again.");
      setDeleting(false);
    }
  }

  if (confirming) {
    return (
      <div className="inline-flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
        >
          {deleting ? "Deleting…" : "Confirm"}
        </button>
        <button
          type="button"
          onClick={() => {
            setConfirming(false);
            setError("");
          }}
          disabled={deleting}
          className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#64748B] transition hover:bg-[#F6F8FA]"
        >
          Cancel
        </button>
        {error && <span className="text-xs text-rose-600">{error}</span>}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setConfirming(true);
      }}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-transparent text-[#64748B] transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 ${
        compact ? "p-1.5" : "px-2.5 py-1.5 text-xs font-medium"
      }`}
      aria-label="Delete interview session"
      title="Delete session"
    >
      <Trash2 className="h-4 w-4" />
      {!compact && <span>Delete</span>}
    </button>
  );
}
