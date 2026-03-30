"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Lightbulb, AlertTriangle, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TranscriptEntry } from "@/types";

const annotationConfig = {
  insight: {
    icon: Lightbulb,
    color: "text-sage",
    bg: "bg-sage-muted",
    label: "Insight",
  },
  correction: {
    icon: AlertTriangle,
    color: "text-destructive",
    bg: "bg-destructive/6",
    label: "Correction",
  },
  strength: {
    icon: Sparkles,
    color: "text-warm",
    bg: "bg-warm/8",
    label: "Strength",
  },
};

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function TranscriptViewer({ entries }: { entries: TranscriptEntry[] }) {
  return (
    <ScrollArea className="h-[560px]">
      <div className="space-y-3 pr-4">
        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1.5">
            {/* Message */}
            <div
              className={cn(
                "rounded-lg p-4",
                entry.role === "interviewer" ? "bg-surface-high/60" : "bg-surface-low"
              )}
            >
              <div className="flex items-center gap-2 mb-2">
                <span
                  className={cn(
                    "text-[10px] font-semibold uppercase tracking-[0.1em]",
                    entry.role === "interviewer"
                      ? "text-sage/60"
                      : "text-muted-foreground/50"
                  )}
                >
                  {entry.role === "interviewer" ? "AI Partner" : "You"}
                </span>
                <span className="text-[10px] text-muted-foreground/30 tabular-nums font-mono">
                  {formatTime(entry.timestamp)}
                </span>
              </div>
              <p className="text-[13px] leading-[1.75] text-foreground/80">
                {entry.content}
              </p>
            </div>

            {/* Annotation */}
            {entry.annotation && (() => {
              const config = annotationConfig[entry.annotation.type];
              const Icon = config.icon;
              return (
                <div className={cn("ml-3 flex items-start gap-2.5 rounded-md px-3 py-2.5", config.bg)}>
                  <Icon className={cn("mt-0.5 h-3 w-3 shrink-0", config.color)} />
                  <div>
                    <p className={cn("text-[10px] font-semibold uppercase tracking-[0.08em]", config.color)}>
                      {config.label}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-[1.6] text-foreground/60">
                      {entry.annotation.text}
                    </p>
                  </div>
                </div>
              );
            })()}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
