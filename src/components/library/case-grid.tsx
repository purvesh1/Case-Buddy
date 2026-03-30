"use client";

import { CaseCard } from "./case-card";
import type { Case } from "@/types";

export function CaseGrid({ cases }: { cases: Case[] }) {
  if (cases.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="heading-serif text-xl text-muted-foreground/60">
          No cases found
        </p>
        <p className="mt-2 text-[13px] text-muted-foreground/40">
          Adjust your filters to explore more cases.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
      {cases.map((c, i) => (
        <div key={c.id} className={`animate-in-up delay-${Math.min(i + 1, 6)}`}>
          <CaseCard caseItem={c} />
        </div>
      ))}
    </div>
  );
}
