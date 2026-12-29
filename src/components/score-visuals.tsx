"use client";

import { useState } from "react";
import type { FeedbackDimensions } from "@/lib/types";
import type { TrendPoint } from "@/lib/analytics";

function getToneClasses(score: number) {
  if (score >= 85) return { stroke: "#059669", bar: "bg-emerald-500", text: "text-emerald-700", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
  if (score >= 70) return { stroke: "#2563eb", bar: "bg-blue-600", text: "text-blue-700", badge: "bg-blue-50 text-blue-700 ring-blue-200" };
  if (score >= 55) return { stroke: "#d97706", bar: "bg-amber-500", text: "text-amber-700", badge: "bg-amber-50 text-amber-700 ring-amber-200" };
  return { stroke: "#e11d48", bar: "bg-rose-500", text: "text-rose-700", badge: "bg-rose-50 text-rose-700 ring-rose-200" };
}

export function ScoreRing({
  score,
  size = 76,
  strokeWidth = 7,
  label,
  dark = false,
}: {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  dark?: boolean;
}) {
  const safe = Math.max(0, Math.min(100, Math.round(score)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (safe / 100) * circumference;
  const tone = getToneClasses(safe);

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={dark ? "rgba(255,255,255,0.14)" : "#e2e8f0"}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={dark && safe >= 85 ? "#34d399" : dark && safe >= 70 ? "#60a5fa" : tone.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`font-bold tabular-nums leading-none ${dark ? "text-white" : "text-slate-900"}`}
            style={{ fontSize: Math.max(15, Math.round(size * 0.27)) }}
          >
            {safe}
          </span>
          {size >= 64 && (
            <span className={`mt-0.5 text-[10px] font-medium ${dark ? "text-slate-400" : "text-slate-400"}`}>
              /100
            </span>
          )}
        </div>
      </div>
      {label && (
        <span className={`text-xs font-medium ${dark ? "text-slate-300" : "text-slate-600"}`}>{label}</span>
      )}
    </div>
  );
}

const dimensionMeta: Array<{ key: keyof FeedbackDimensions; label: string; hint: string }> = [
  { key: "technical", label: "Technical depth", hint: "Substance, accuracy & tradeoffs" },
  { key: "clarity", label: "Clarity", hint: "Directness & ease of understanding" },
  { key: "structure", label: "Structure", hint: "Logical flow & STAR framing" },
  { key: "relevance", label: "Relevance", hint: "Addresses the prompt squarely" },
];

export function DimensionBars({
  dimensions,
  compact = false,
  dark = false,
}: {
  dimensions: FeedbackDimensions;
  compact?: boolean;
  dark?: boolean;
}) {
  return (
    <div className={compact ? "space-y-2.5" : "space-y-4"}>
      {dimensionMeta.map(({ key, label, hint }) => {
        const value = Math.max(0, Math.min(100, Math.round(dimensions[key])));
        const tone = getToneClasses(value);
        return (
          <div key={key}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <div>
                <span className={`${compact ? "text-xs" : "text-sm"} font-medium ${dark ? "text-slate-200" : "text-slate-800"}`}>
                  {label}
                </span>
                {!compact && (
                  <span className={`ml-2 text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>
                    {hint}
                  </span>
                )}
              </div>
              <span className={`${compact ? "text-xs" : "text-sm"} font-semibold tabular-nums ${dark ? "text-white" : tone.text}`}>
                {value}
              </span>
            </div>
            <div className={`h-2 w-full overflow-hidden rounded-full ${dark ? "bg-white/10" : "bg-slate-100"}`}>
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${dark ? (value >= 85 ? "bg-emerald-400" : "bg-blue-400") : tone.bar}`}
                style={{ width: `${value}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ScoreTrendChart({ data }: { data: TrendPoint[] }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 text-center">
        <p className="text-sm font-medium text-slate-700">No evaluated sessions yet</p>
        <p className="mt-1 max-w-xs text-xs text-slate-500">
          Complete a question and request AI feedback to unlock your score progression chart.
        </p>
      </div>
    );
  }

  const width = 640;
  const height = 220;
  const pad = { top: 20, right: 24, bottom: 36, left: 36 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const getX = (index: number) =>
    data.length === 1 ? pad.left + innerW / 2 : pad.left + (index / (data.length - 1)) * innerW;
  const getY = (score: number) => pad.top + ((100 - Math.max(0, Math.min(100, score))) / 100) * innerH;

  const linePath = data
    .map((point, index) => `${index === 0 ? "M" : "L"} ${getX(index).toFixed(1)} ${getY(point.score).toFixed(1)}`)
    .join(" ");

  const areaPath =
    data.length > 1
      ? `${linePath} L ${getX(data.length - 1).toFixed(1)} ${(pad.top + innerH).toFixed(1)} L ${getX(0).toFixed(1)} ${(pad.top + innerH).toFixed(1)} Z`
      : "";

  const yTicks = [0, 25, 50, 75, 100];
  const activePoint = hoveredIndex !== null ? data[hoveredIndex] : null;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label="Interview score trend over time"
      >
        <defs>
          <linearGradient id="scoreAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {yTicks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={pad.left}
                y1={y}
                x2={width - pad.right}
                y2={y}
                stroke={tick === 0 ? "#cbd5e1" : "#f1f5f9"}
                strokeWidth="1"
              />
              <text
                x={pad.left - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[11px] tabular-nums"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#scoreAreaGrad)" />}
        {data.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="#2563eb"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {data.map((point, index) => {
          const x = getX(index);
          const y = getY(point.score);
          const isHovered = hoveredIndex === index;
          return (
            <g
              key={point.id}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="cursor-pointer"
            >
              <circle cx={x} cy={y} r="14" fill="transparent" />
              <circle
                cx={x}
                cy={y}
                r={isHovered ? 6 : 4.5}
                fill="#ffffff"
                stroke="#2563eb"
                strokeWidth={isHovered ? 3 : 2.5}
              />
              <text
                x={x}
                y={height - 10}
                textAnchor="middle"
                className={`text-[11px] ${isHovered ? "fill-slate-900 font-semibold" : "fill-slate-400"}`}
              >
                {point.label}
              </text>
            </g>
          );
        })}
      </svg>

      {activePoint && hoveredIndex !== null && (
        <div
          className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 rounded-lg border border-slate-200 bg-slate-900 px-3 py-2 text-xs text-white shadow-lg"
          style={{
            left: `${Math.min(84, Math.max(16, (getX(hoveredIndex) / width) * 100))}%`,
          }}
        >
          <p className="font-semibold">{activePoint.role}</p>
          <p className="mt-0.5 text-slate-300 tabular-nums">
            {activePoint.score}/100 · {activePoint.date}
          </p>
        </div>
      )}
    </div>
  );
}
