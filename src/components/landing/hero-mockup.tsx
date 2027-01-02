"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bot, CheckCircle2, Clock, Mic, MicOff, Volume2 } from "lucide-react";
import { easeOutSmooth } from "@/components/motion-provider";

const waveformHeights = [
  10, 22, 16, 30, 14, 26, 34, 18, 28, 12,
  24, 36, 20, 32, 15, 29, 22, 34, 16, 26,
  12, 24, 18, 30,
];

function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function HeroMockup() {
  const [micActive, setMicActive] = useState(true);
  const [seconds, setSeconds] = useState(258); // 04:18

  useEffect(() => {
    const id = window.setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.15, ease: easeOutSmooth }}
      className="relative mx-auto w-full max-w-[600px]"
    >
      {/* Subtle offset decorative green corner plate */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-3 -bottom-3 hidden h-full w-full rounded-2xl border border-[#B7E7CD] bg-[#E9F8F0] sm:block"
      />

      {/* Laptop / Dashboard Frame */}
      <div className="mockup-shadow relative overflow-hidden rounded-2xl border border-[#1F2937] bg-[#111827] text-white">
        {/* Top Window Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0D131F] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
            <span className="ml-2 font-mono text-[11px] text-slate-400">
              intervexa / frontend-engineer
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Timer */}
            <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-200 tabular-nums">
              <Clock className="h-3 w-3 text-[#00B85C]" />
              {formatTime(seconds)}
            </span>

            {/* Live Status Indicator */}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00B85C]/40 bg-[#00B85C]/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#34D399]">
              <span className="status-pulse h-1.5 w-1.5 rounded-full bg-[#00B85C]" />
              LIVE
            </span>
          </div>
        </div>

        {/* Mock Interview Body */}
        <div className="space-y-4 p-4 sm:p-6">
          {/* AI Interviewer Row */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#00B85C]/40 bg-[#00B85C]/15 text-[#00B85C]"
              >
                <Bot className="h-5 w-5" />
                <span className="status-pulse absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#111827] bg-[#00B85C]" />
              </motion.div>
              <div>
                <p className="text-sm font-semibold text-white">Intervexa AI Interviewer</p>
                <p className="text-xs text-slate-400">Technical Round · Question 02 of 05</p>
              </div>
            </div>

            <span className="hidden rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-amber-300 sm:inline-flex">
              Medium
            </span>
          </div>

          {/* Question Card */}
          <div className="rounded-xl border border-white/10 bg-[#182235] p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#00B85C]">
              <Volume2 className="h-3.5 w-3.5" />
              Active prompt
            </div>
            <p className="mt-2 text-sm font-medium leading-relaxed text-slate-100 sm:text-[15px]">
              “How do you diagnose and eliminate unnecessary re-renders in a large React dashboard without hurting readability?”
            </p>
          </div>

          {/* Waveform + Microphone Bar */}
          <div className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-[#0D131F] p-3.5">
            <button
              type="button"
              onClick={() => setMicActive((active) => !active)}
              aria-label={micActive ? "Mute microphone preview" : "Unmute microphone preview"}
              aria-pressed={micActive}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition active:scale-95 ${
                micActive
                  ? "bg-[#00B85C] text-[#111827] hover:bg-[#00A352]"
                  : "border border-white/15 bg-white/10 text-slate-300 hover:bg-white/15"
              }`}
            >
              {micActive ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
            </button>

            <div className="flex h-10 flex-1 items-center justify-between gap-[3px] overflow-hidden" aria-hidden="true">
              {waveformHeights.map((h, i) => (
                <motion.span
                  key={i}
                  className="w-[3px] rounded-full bg-[#00B85C]"
                  animate={
                    micActive
                      ? {
                          height: [Math.max(5, Math.round(h * 0.35)), h, Math.max(6, Math.round(h * 0.45))],
                          opacity: [0.5, 1, 0.65],
                        }
                      : { height: 4, opacity: 0.28 }
                  }
                  transition={
                    micActive
                      ? {
                          duration: 0.85 + (i % 5) * 0.14,
                          repeat: Infinity,
                          repeatType: "mirror",
                          ease: "easeInOut",
                          delay: (i % 7) * 0.06,
                        }
                      : { duration: 0.25 }
                  }
                />
              ))}
            </div>

            <span className="hidden shrink-0 text-[11px] font-medium text-slate-400 sm:inline">
              {micActive ? "Listening" : "Muted"}
            </span>
          </div>

          {/* Live Evaluation Mini Footer */}
          <div className="grid grid-cols-3 gap-2.5 border-t border-white/10 pt-3.5">
            {[
              { label: "Technical", value: "88" },
              { label: "Clarity", value: "84" },
              { label: "Structure", value: "86" },
            ].map((metric) => (
              <div
                key={metric.label}
                className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{metric.label}</span>
                  <span className="font-semibold text-[#00B85C] tabular-nums">{metric.value}</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metric.value}%` }}
                    transition={{ duration: 0.9, delay: 0.4, ease: easeOutSmooth }}
                    className="h-full rounded-full bg-[#00B85C]"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#00B85C]" />
              Draft saved to PostgreSQL
            </span>
            <span className="font-mono text-slate-500">Press mic to toggle preview</span>
          </div>
        </div>
      </div>

      {/* Subtle Laptop Base Lip */}
      <div
        aria-hidden="true"
        className="mx-auto mt-1 h-2 w-[92%] rounded-b-xl border border-t-0 border-[#E5E7EB] bg-[#E5E7EB]"
      />
    </motion.div>
  );
}
