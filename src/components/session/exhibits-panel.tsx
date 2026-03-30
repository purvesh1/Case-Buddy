"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { FileText, Info } from "lucide-react";
import type { Case } from "@/types";

export function ExhibitsPanel({ caseData }: { caseData: Case }) {
  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/50">
          Reference Materials
        </p>

        {caseData.exhibitCount > 0 ? (
          <div className="rounded-lg bg-surface-high/60 p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <FileText className="h-3.5 w-3.5 text-sage/60" />
              <h4 className="text-[12px] font-semibold">Case Exhibits</h4>
            </div>
            <p className="text-[11px] leading-[1.7] text-muted-foreground/70">
              {caseData.exhibitCount} exhibit{caseData.exhibitCount > 1 ? "s" : ""} for this case.
              Exhibits will be presented by the interviewer during the session as needed.
            </p>
          </div>
        ) : (
          <div className="rounded-lg bg-surface-high/60 p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Info className="h-3.5 w-3.5 text-muted-foreground/40" />
              <h4 className="text-[12px] font-semibold">No Exhibits</h4>
            </div>
            <p className="text-[11px] leading-[1.7] text-muted-foreground/70">
              This case does not include supplementary exhibits.
            </p>
          </div>
        )}

        {/* Case metadata */}
        <div className="rounded-lg bg-surface-high/60 p-4 space-y-3">
          <h4 className="text-[12px] font-semibold">Case Details</h4>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Duration", value: `${caseData.estimatedMinutes}m` },
              { label: "Difficulty", value: caseData.difficulty.charAt(0).toUpperCase() + caseData.difficulty.slice(1) },
              { label: "Industry", value: caseData.industry },
              { label: "Firm", value: caseData.company },
            ].map((m) => (
              <div key={m.label} className="rounded-md bg-surface-highest/60 p-2.5 text-center">
                <p className="text-[10px] text-muted-foreground/50">{m.label}</p>
                <p className="text-[13px] font-medium mt-0.5">{m.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}
