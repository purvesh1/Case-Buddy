"use client";

import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type StageStatus = "completed" | "active" | "pending";

export interface Stage {
  label: string;
  description: string;
  status: StageStatus;
}

export function PipelineStages({ stages }: { stages: Stage[] }) {
  return (
    <div className="space-y-0">
      {stages.map((stage, i) => (
        <div key={stage.label} className="flex gap-5">
          {/* Timeline */}
          <div className="flex flex-col items-center">
            <div
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full transition-all duration-500",
                stage.status === "completed" && "bg-sage text-white",
                stage.status === "active" && "bg-sage/15 text-sage",
                stage.status === "pending" && "bg-surface-high text-muted-foreground/30"
              )}
            >
              {stage.status === "completed" && <Check className="h-3.5 w-3.5" />}
              {stage.status === "active" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {stage.status === "pending" && (
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
              )}
            </div>
            {i < stages.length - 1 && (
              <div
                className={cn(
                  "w-px flex-1 min-h-[2.5rem] transition-colors duration-500",
                  stage.status === "completed" ? "bg-sage/40" : "bg-border"
                )}
              />
            )}
          </div>

          {/* Content */}
          <div className="pb-8 pt-0.5">
            <h3
              className={cn(
                "text-[13px] font-medium transition-colors duration-500",
                stage.status === "pending" && "text-muted-foreground/40"
              )}
            >
              {stage.label}
            </h3>
            <p className="mt-0.5 text-[11px] text-muted-foreground/50 leading-relaxed">
              {stage.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
