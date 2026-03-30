"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, FileText, ArrowUpRight, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatLabel } from "@/lib/format";
import { startSession } from "@/server/actions/session";
import type { Case } from "@/types";

const difficultyConfig = {
  beginner: { label: "Foundational", color: "text-sage bg-sage-muted" },
  intermediate: { label: "Intermediate", color: "text-warm bg-warm/10" },
  advanced: { label: "Advanced", color: "text-destructive bg-destructive/8" },
};

export function CaseCard({ caseItem }: { caseItem: Case }) {
  const router = useRouter();
  const [isStarting, setIsStarting] = useState(false);
  const diff = difficultyConfig[caseItem.difficulty];
  const hasFeedback = caseItem.attempts > 0;

  const handleStart = async () => {
    setIsStarting(true);
    const result = await startSession(caseItem.id);
    if ("sessionId" in result) {
      router.push(`/session/${result.sessionId}`);
    } else {
      setIsStarting(false);
    }
  };

  return (
    <div className="group relative rounded-xl bg-card tonal-lift p-5 transition-all duration-300 hover:shadow-ambient-sm hover:-translate-y-0.5">
      <div className="space-y-3.5">
        {/* Top: Company + Difficulty */}
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            {caseItem.company}
          </span>
          <span
            className={cn(
              "text-[10px] font-semibold uppercase tracking-[0.08em] rounded-md px-2 py-0.5",
              diff.color
            )}
          >
            {diff.label}
          </span>
        </div>

        {/* Title */}
        <h3 className="heading-serif text-[17px] font-medium leading-[1.3]">
          {caseItem.title}
        </h3>

        {/* Description */}
        <p className="text-[12.5px] leading-[1.7] text-muted-foreground line-clamp-2">
          {caseItem.description}
        </p>

        {/* Tags */}
        <div className="flex gap-1.5">
          <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground/70 bg-surface-high rounded px-1.5 py-0.5">
            {formatLabel(caseItem.type)}
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground/70 bg-surface-high rounded px-1.5 py-0.5">
            {caseItem.industry}
          </span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground/60">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {caseItem.estimatedMinutes}m
            </span>
            <span className="flex items-center gap-1">
              <FileText className="h-3 w-3" />
              {caseItem.exhibitCount}
            </span>
            {caseItem.attempts > 0 && (
              <span>
                {caseItem.attempts} attempt{caseItem.attempts > 1 ? "s" : ""}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Feedback link for completed cases */}
            {hasFeedback && (
              <Link
                href={`/feedback/${caseItem.id}`}
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1 text-[11px] text-muted-foreground/40 hover:text-sage transition-colors duration-200"
                title="View feedback"
              >
                <BarChart3 className="h-3 w-3" />
                <span className="hidden sm:inline">Feedback</span>
              </Link>
            )}

            {/* Launch */}
            <button
              onClick={handleStart}
              disabled={isStarting}
              className="flex items-center gap-1 text-[11px] font-medium text-sage/70 hover:text-sage transition-colors duration-200 disabled:opacity-50"
            >
              {isStarting ? "Starting..." : hasFeedback ? "Retry" : "Start"}
              <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
