"use client";

import { useId } from "react";
import { scoreGradient } from "@/lib/format";
import type { FeedbackDimension } from "@/types";

function ScoreRing({ score }: { score: number }) {
  const gradientId = useId();
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="100" height="100" className="-rotate-90">
        {/* Track */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          className="text-surface-high"
        />
        {/* Fill */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(0.16, 1, 0.3, 1)" }}
        />
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--chart-3)" />
            <stop offset="100%" stopColor="var(--sage)" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="heading-serif text-[28px] font-light tabular-nums">
          {score}
        </span>
      </div>
    </div>
  );
}

function DimensionBar({ dimension }: { dimension: FeedbackDimension }) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <span className="text-[12px] font-medium">{dimension.name}</span>
        <span className="text-[12px] font-semibold tabular-nums text-muted-foreground">
          {dimension.score}
        </span>
      </div>
      <div className="h-1 w-full rounded-full bg-surface-high overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{
            width: `${dimension.score}%`,
            background: scoreGradient(dimension.score),
          }}
        />
      </div>
      <p className="text-[11px] leading-relaxed text-muted-foreground/50">
        {dimension.comment}
      </p>
    </div>
  );
}

export function MetricsPanel({
  overallScore,
  dimensions,
}: {
  overallScore: number;
  dimensions: FeedbackDimension[];
}) {
  return (
    <div className="space-y-8">
      {/* Overall */}
      <div className="flex items-center gap-6">
        <ScoreRing score={overallScore} />
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/50">
            Overall Score
          </p>
          <p className="mt-1 text-[12px] text-muted-foreground/60 leading-relaxed max-w-[200px]">
            {overallScore >= 85
              ? "MBB interview ready."
              : overallScore >= 70
              ? "Strong performance with areas to refine."
              : "Review feedback below."}
          </p>
        </div>
      </div>

      {/* Dimensions */}
      <div className="space-y-5">
        {dimensions.map((d) => (
          <DimensionBar key={d.name} dimension={d} />
        ))}
      </div>
    </div>
  );
}
