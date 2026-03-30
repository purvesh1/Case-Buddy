"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { PipelineStages, type Stage } from "@/components/synthesis/pipeline-stages";
import { createClient } from "@/lib/supabase/client";

const initialStages: Stage[] = [
  {
    label: "Compiling transcript",
    description: "Extracting and structuring the session conversation.",
    status: "active",
  },
  {
    label: "Evaluating quantitative reasoning",
    description: "Assessing mathematical accuracy, estimation quality, and analytical rigor.",
    status: "pending",
  },
  {
    label: "Analyzing business acumen",
    description: "Reviewing framework quality, commercial sense, and strategic thinking.",
    status: "pending",
  },
  {
    label: "Generating synthesis",
    description: "Building your personalized performance report.",
    status: "pending",
  },
];

function advanceStages(stages: Stage[], completedUpTo: number): Stage[] {
  return stages.map((s, i) => {
    if (i < completedUpTo) return { ...s, status: "completed" as const };
    if (i === completedUpTo) return { ...s, status: "active" as const };
    return { ...s, status: "pending" as const };
  });
}

function completeAllStages(stages: Stage[]): Stage[] {
  return stages.map((s) => ({ ...s, status: "completed" as const }));
}

export default function SynthesisPage() {
  const router = useRouter();
  const params = useParams();
  const sessionId = params.id as string;

  const [stages, setStages] = useState<Stage[]>(initialStages);
  const [progress, setProgress] = useState(8);
  const [subtitle, setSubtitle] = useState(
    "AI agents are evaluating your performance across multiple dimensions."
  );
  const [hasError, setHasError] = useState(false);
  const invokedRef = useRef(false);

  useEffect(() => {
    if (invokedRef.current) return;
    invokedRef.current = true;

    const supabase = createClient();

    async function run() {
      // Fire the Edge Function (blocks until feedback generation completes)
      const { error } = await supabase.functions.invoke("generate-feedback", {
        body: { sessionId },
      });

      if (error) {
        setHasError(true);
        setSubtitle(error.message ?? "An error occurred while generating feedback.");
        return;
      }

      // Animate through the 4 pipeline stages quickly after success
      const stageDelays = [500, 1500, 3000, 4500];

      stageDelays.forEach((delay, idx) => {
        setTimeout(() => {
          if (idx < 3) {
            setStages((prev) => advanceStages(prev, idx + 1));
            setProgress([30, 58, 82, 100][idx]!);
          } else {
            setStages((prev) => completeAllStages(prev));
            setProgress(100);
          }
        }, delay);
      });

      // After animation completes, fetch case_id and navigate
      setTimeout(async () => {
        const { data: session, error: fetchError } = await supabase
          .from("sessions")
          .select("case_id")
          .eq("id", sessionId)
          .single();

        if (fetchError || !session?.case_id) {
          setHasError(true);
          setSubtitle(
            fetchError?.message ?? "Could not find the session's case. Please try again."
          );
          return;
        }

        router.push(`/feedback/${session.case_id}`);
      }, 4500 + 1000);
    }

    run();
  }, [sessionId, router]);

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center grain relative">
      {/* Background glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="w-[500px] h-[500px] rounded-full blur-[150px] transition-opacity duration-1000"
          style={{
            background: "radial-gradient(circle, rgba(107, 158, 120, 0.06) 0%, transparent 70%)",
            opacity: progress > 50 ? 1 : 0.4,
          }}
        />
      </div>

      <div className="relative z-10 max-w-md w-full px-6 space-y-12 animate-in-up">
        {/* Header */}
        <div className="text-center space-y-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-sage/60">
            {hasError ? "Something Went Wrong" : "Analysis in Progress"}
          </p>
          <h1 className="heading-serif text-[32px] font-light tracking-tight">
            Synthesis
          </h1>
          <p className="text-[13px] text-muted-foreground/50 max-w-xs mx-auto">
            {subtitle}
          </p>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="h-1 w-full rounded-full bg-surface-high overflow-hidden">
            <div
              className="h-full rounded-full gradient-primary transition-all duration-700 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[11px] text-muted-foreground/40 text-right tabular-nums">
            {progress}%
          </p>
        </div>

        {/* Pipeline */}
        <PipelineStages stages={stages} />
      </div>
    </div>
  );
}
