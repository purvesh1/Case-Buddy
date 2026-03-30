"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { formatLabel } from "@/lib/format";
import type { Case } from "@/types";

export function CaseBriefPanel({ caseData }: { caseData: Case }) {
  return (
    <ScrollArea className="h-full">
      <div className="p-5 pt-6 space-y-6">
        {/* Classification stripe */}
        <div className="flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-destructive/70" />
          <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-destructive/60">
            Case Brief
          </span>
        </div>

        {/* Title block */}
        <div className="space-y-2.5">
          <h2 className="heading-serif text-[20px] font-medium leading-[1.25] text-foreground/90">
            {caseData.title}
          </h2>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9px] uppercase tracking-[0.12em] text-muted-foreground/50">
            <span>{caseData.company}</span>
            <span className="text-muted-foreground/20">|</span>
            <span>{formatLabel(caseData.type)}</span>
            <span className="text-muted-foreground/20">|</span>
            <span>{caseData.industry}</span>
          </div>
        </div>

        {/* Divider — tonal, not a line */}
        <div className="h-px bg-gradient-to-r from-transparent via-muted-foreground/8 to-transparent" />

        {/* Description */}
        <div className="space-y-2">
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/40">
            Context
          </p>
          <p className="text-[12.5px] leading-[1.8] text-foreground/60">
            {caseData.description}
          </p>
        </div>

        {/* Quick facts */}
        <div className="space-y-2">
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/40">
            Parameters
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { label: "Duration", value: `~${caseData.estimatedMinutes} min` },
              {
                label: "Difficulty",
                value:
                  caseData.difficulty.charAt(0).toUpperCase() +
                  caseData.difficulty.slice(1),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg bg-surface-high/50 px-3 py-2"
              >
                <p className="text-[9px] text-muted-foreground/40">{item.label}</p>
                <p className="text-[12px] font-medium mt-0.5">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Exhibits note */}
        {caseData.exhibitCount > 0 && (
          <>
            <div className="h-px bg-gradient-to-r from-transparent via-muted-foreground/8 to-transparent" />
            <p className="text-[11px] leading-[1.7] text-muted-foreground/40">
              {caseData.exhibitCount} exhibit{caseData.exhibitCount > 1 ? "s" : ""}{" "}
              available — the interviewer will share them as relevant.
            </p>
          </>
        )}
      </div>
    </ScrollArea>
  );
}
