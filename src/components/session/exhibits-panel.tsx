"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { FileText } from "lucide-react";
import { formatLabel } from "@/lib/format";
import type { Case } from "@/types";

export function ExhibitsPanel({ caseData }: { caseData: Case }) {
  return (
    <ScrollArea className="h-full">
      <div className="p-5 pt-6 space-y-6">
        <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/40">
          Reference
        </p>

        {/* Exhibits */}
        {caseData.exhibitCount > 0 ? (
          <div className="space-y-2">
            {Array.from({ length: caseData.exhibitCount }, (_, i) => (
              <div
                key={i}
                className="flex items-center gap-2.5 rounded-lg bg-surface-high/40 px-3 py-2.5"
              >
                <FileText className="h-3.5 w-3.5 text-sage/50 shrink-0" />
                <span className="text-[12px] text-foreground/60">
                  Exhibit {i + 1}
                </span>
              </div>
            ))}
            <p className="text-[10px] text-muted-foreground/35 leading-relaxed pt-1">
              Exhibits are presented during the interview when relevant to your analysis.
            </p>
          </div>
        ) : (
          <p className="text-[11px] text-muted-foreground/40 leading-[1.7]">
            This case does not include supplementary exhibits.
          </p>
        )}

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-muted-foreground/8 to-transparent" />

        {/* Case meta */}
        <div className="space-y-3">
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/40">
            Case Details
          </p>
          <div className="space-y-1.5">
            {[
              { label: "Firm Style", value: caseData.company },
              { label: "Type", value: formatLabel(caseData.type) },
              { label: "Industry", value: caseData.industry },
              { label: "Est. Duration", value: `${caseData.estimatedMinutes} min` },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between py-1.5"
              >
                <span className="text-[10px] text-muted-foreground/40">
                  {item.label}
                </span>
                <span className="text-[11px] font-medium text-foreground/70">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}
