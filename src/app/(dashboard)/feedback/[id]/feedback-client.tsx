"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Share2, ChevronDown } from "lucide-react";
import { MetricsPanel } from "@/components/feedback/metrics-panel";
import { TranscriptViewer } from "@/components/feedback/transcript-viewer";
import { InsightsPanel } from "@/components/feedback/insights-panel";
import { cn } from "@/lib/utils";
import { formatLabel, scoreClasses, scoreColor } from "@/lib/format";
import type { Case, Feedback, TranscriptEntry } from "@/types";

interface Props {
  caseData: Case;
  feedbacks: Feedback[];
  sessionTranscript: TranscriptEntry[];
  sessionDurationSeconds: number;
}

export function FeedbackClient({
  caseData,
  feedbacks,
  sessionTranscript,
  sessionDurationSeconds,
}: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dropdownOpen) return;
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [dropdownOpen]);

  const currentFeedback = feedbacks[selectedIndex] ?? feedbacks[0];

  return (
    <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-10 space-y-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-[11px] text-muted-foreground/40 animate-in-up">
        <Link
          href="/library"
          className="hover:text-foreground transition-colors"
        >
          Library
        </Link>
        <span className="text-muted-foreground/20">/</span>
        <span>{formatLabel(caseData.type)}</span>
        <span className="text-muted-foreground/20">/</span>
        <span className="text-foreground/60">Feedback</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between animate-in-up delay-1">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <Link
              href="/library"
              className="p-1 rounded-md text-muted-foreground/40 hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="heading-serif text-[24px] font-medium tracking-tight">
              {caseData.title}
            </h1>
          </div>
          <p className="ml-8 text-[11px] text-muted-foreground/40 tracking-wide">
            {caseData.company} &middot;{" "}
            {Math.floor(sessionDurationSeconds / 60)} min &middot;{" "}
            {new Date(currentFeedback.attemptDate).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Attempt selector */}
          {feedbacks.length > 1 && (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className={cn(
                  "flex items-center gap-2 h-8 px-3 rounded-lg text-[12px] font-medium transition-all duration-200",
                  "bg-surface-high/60 hover:bg-surface-high text-foreground"
                )}
              >
                Attempt {currentFeedback.attemptNumber}
                <span className="text-muted-foreground/40">
                  ({currentFeedback.overallScore})
                </span>
                <ChevronDown
                  className={cn(
                    "h-3 w-3 text-muted-foreground/40 transition-transform duration-200",
                    dropdownOpen && "rotate-180"
                  )}
                />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-1 z-20 min-w-[220px] rounded-xl bg-card tonal-lift shadow-ambient-sm py-1 overflow-hidden">
                  {feedbacks.map((fb, i) => (
                    <button
                      key={fb.id}
                      onClick={() => {
                        setSelectedIndex(i);
                        setDropdownOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center justify-between px-3.5 py-2.5 text-left transition-colors duration-150",
                        i === selectedIndex
                          ? "bg-sage-muted"
                          : "hover:bg-surface-high/50"
                      )}
                    >
                      <div>
                        <p className="text-[12px] font-medium">
                          Attempt {fb.attemptNumber}
                        </p>
                        <p className="text-[10px] text-muted-foreground/40 mt-0.5">
                          {new Date(fb.attemptDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "heading-serif text-[15px] font-medium tabular-nums",
                            scoreClasses(fb.overallScore)
                          )}
                        >
                          {fb.overallScore}
                        </span>
                        {i === selectedIndex && (
                          <span className="h-1.5 w-1.5 rounded-full bg-sage" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            className="p-2 rounded-lg text-muted-foreground/30 hover:text-foreground hover:bg-surface-high transition-all"
            aria-label="Share feedback"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 animate-in-up delay-2">
        <div className="lg:col-span-5 space-y-10">
          <MetricsPanel
            overallScore={currentFeedback.overallScore}
            dimensions={currentFeedback.dimensions}
          />
          <div className="h-px bg-border/50" />
          <InsightsPanel
            executiveSummary={currentFeedback.executiveSummary}
            strengths={currentFeedback.strengths}
            improvements={currentFeedback.improvements}
            nextSteps={currentFeedback.nextSteps}
          />
        </div>

        <div className="lg:col-span-7">
          <div className="sticky top-[4.5rem]">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/40 mb-4">
              Annotated Transcript
            </p>
            <TranscriptViewer entries={sessionTranscript} />
          </div>
        </div>
      </div>
    </div>
  );
}
