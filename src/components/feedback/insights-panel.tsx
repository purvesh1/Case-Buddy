"use client";

import { TrendingUp, ArrowRight } from "lucide-react";

export function InsightsPanel({
  executiveSummary,
  strengths,
  improvements,
  nextSteps,
}: {
  executiveSummary: string;
  strengths: string[];
  improvements: string[];
  nextSteps: string[];
}) {
  return (
    <div className="space-y-8">
      {/* Executive Summary */}
      <div className="space-y-2.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-sage/60">
          AI Executive Summary
        </p>
        <p className="text-[13px] leading-[1.8] text-foreground/70 font-serif italic">
          &ldquo;{executiveSummary}&rdquo;
        </p>
      </div>

      {/* Strengths */}
      <div className="space-y-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/50">
          Strengths
        </p>
        <div className="space-y-2">
          {strengths.map((s, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <TrendingUp className="mt-0.5 h-3 w-3 shrink-0 text-sage/50" />
              <span className="text-[12px] leading-relaxed">{s}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Improvements */}
      <div className="space-y-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/50">
          Areas to Develop
        </p>
        <div className="space-y-2">
          {improvements.map((s, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-warm/50" />
              <span className="text-[12px] leading-relaxed">{s}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Mastery Path */}
      <div className="space-y-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/50">
          Recommended Drills
        </p>
        <div className="space-y-1.5">
          {nextSteps.map((step, i) => (
            <button
              key={i}
              className="w-full text-left rounded-lg bg-surface-high/40 hover:bg-surface-high px-3.5 py-2.5 flex items-center justify-between group transition-colors duration-200"
            >
              <span className="text-[12px]">{step}</span>
              <ArrowRight className="h-3 w-3 text-muted-foreground/0 group-hover:text-sage/50 transition-all" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
