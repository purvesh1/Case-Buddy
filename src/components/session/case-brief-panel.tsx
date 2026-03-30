"use client";

import { FileText } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatLabel } from "@/lib/format";
import type { Case } from "@/types";

export function CaseBriefPanel({ caseData }: { caseData: Case }) {
  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-7">
        {/* Confidential */}
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-destructive animate-pulse" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-destructive/80">
            Confidential Brief
          </span>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h2 className="heading-serif text-[22px] font-medium leading-[1.2]">
            {caseData.title}
          </h2>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.1em] text-muted-foreground/60">
            <span>{caseData.company}</span>
            <span className="h-0.5 w-0.5 rounded-full bg-muted-foreground/30" />
            <span>{formatLabel(caseData.type)}</span>
            <span className="h-0.5 w-0.5 rounded-full bg-muted-foreground/30" />
            <span>{caseData.industry}</span>
          </div>
        </div>

        {/* Summary */}
        <div className="space-y-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/50">
            Summary
          </p>
          <p className="text-[13px] leading-[1.75] text-foreground/70">
            {caseData.description}
          </p>
        </div>

        {/* Exhibits */}
        {caseData.exhibitCount > 0 && (
          <div className="space-y-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/50">
              Exhibits &amp; Artifacts
            </p>
            <div className="rounded-lg bg-surface-high/60 px-3 py-3 flex items-center gap-3">
              <FileText className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
              <p className="text-[12px] text-muted-foreground/60">
                {caseData.exhibitCount} exhibit{caseData.exhibitCount > 1 ? "s" : ""} will be available during the interview
              </p>
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  );
}
