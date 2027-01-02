"use client";

import { useState } from "react";
import type { FeedbackDimensions } from "@/lib/types";
import type { TrendPoint } from "@/lib/analytics";

function getToneClasses(score: number) {
  if (score >= 85) {
    return {
      stroke: "#00B85C",
      bar: "bg-[#00B85C]",
      text: "text-[#008F46]",
      badge: "bg-[#E9F8F0] text-[#008F46] border-[#B7E7CD]",
    };
  }
  if (score >= 70) {
    return {
      stroke: "#00B85C",
      bar: "bg-[#00B85C]",
      text: "text-[#008F46]",
      badge: "bg-[#E9F8F0] text-[#008F46] border-[#B7E7CD]",
    };
  }
  if (score >= 55) {
    return {
      stroke: "#D97706",
      bar: "bg-amber-500",
      text: "text-amber-700",
      badge: "bg-amber-50 text-amber-700 border-amber-200",
    };
  }
  return {
    stroke: "#E11D48",
    bar: "bg-rose-500",
    text: "text-rose-700",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
  };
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
            stroke={dark ? "rgba(255,255,255,0.14)" : "#E5E7EB"}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={tone.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`font-bold tabular-nums leading-none ${dark ? "text-white" : "text-[#101820]"}`}
            style={{ fontSize: Math.max(15, Math.round(size * 0.27)) }}
          >
            {safe}
          </span>
          {size >= 64 && (
            <span className={`mt-0.5 text-[10px] font-medium ${dark ? "text-slate-400" : "text-[#64748B]"}`}>
              /100
            </span>
          )}
        </div>
      </div>
      {label && (
        <span className={`text-xs font-medium ${dark ? "text-slate-300" : "text-[#64748B]"}`}>{label}</span>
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
                <span className={`${compact ? "text-xs" : "text-sm"} font-medium ${dark ? "text-slate-200" : "text-[#101820]"}`}>
                  {label}
                </span>
                {!compact && (
                  <span className={`ml-2 text-xs ${dark ? "text-slate-400" : "text-[#64748B]"}`}>
                    {hint}
                  </span>
                )}
              </div>
              <span className={`${compact ? "text-xs" : "text-sm"} font-semibold tabular-nums ${dark ? "text-[#00B85C]" : tone.text}`}>
                {value}
              </span>
            </div>
            <div className={`h-2 w-full overflow-hidden rounded-full ${dark ? "bg-white/10" : "bg-[#F6F8FA] border border-[#E5E7EB]"}`}>
              <div
                className={`h-full rounded-full transition-all duration-700 ease-out ${tone.bar}`}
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
      <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-[#E5E7EB] bg-[#F6F8FA] px-6 text-center">
        <p className="text-sm font-semibold text-[#101820]">No evaluated sessions yet</p>
        <p className="mt-1 max-w-xs text-xs text-[#64748B]">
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
        {yTicks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={pad.left}
                y1={y}
                x2={width - pad.right}
                y2={y}
                stroke={tick === 0 ? "#D1D5DB" : "#E5E7EB"}
                strokeWidth="1"
              />
              <text
                x={pad.left - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-[#64748B] text-[11px] tabular-nums"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="#00B85C" fillOpacity="0.08" />}
        {data.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="#00B85C"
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
                fill="#FFFFFF"
                stroke="#00B85C"
                strokeWidth={isHovered ? 3 : 2.5}
              />
              <text
                x={x}
                y={height - 10}
                textAnchor="middle"
                className={`text-[11px] ${isHovered ? "fill-[#101820] font-semibold" : "fill-[#64748B]"}`}
              >
                {point.label}
              </text>
            </g>
          );
        })}
      </svg>

      {activePoint && hoveredIndex !== null && (
        <div
          className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 rounded-lg border border-[#1F2937] bg-[#111827] px-3 py-2 text-xs text-white shadow-lg"
          style={{
            left: `${Math.min(84, Math.max(16, (getX(hoveredIndex) / width) * 100))}%`,
          }}
        >
          <p className="font-semibold">{activePoint.role}</p>
          <p className="mt-0.5 text-[#00B85C] tabular-nums">
            {activePoint.score}/100 · <span className="text-slate-300">{activePoint.date}</span>
          </p>
        </div>
      )}
    </div>
  );
}
