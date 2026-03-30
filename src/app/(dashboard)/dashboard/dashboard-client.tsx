"use client";

import Link from "next/link";
import { ArrowUpRight, TrendingUp, Clock, Target, BookOpen } from "lucide-react";
import type { Feedback, Case } from "@/types";

interface Props {
  userName: string;
  avgScore: number;
  sessionsCompleted: number;
  uniqueCases: number;
  totalTime: number;
  improvement: number | null;
  dimensionAverages: { name: string; avg: number }[];
  recentWithCases: {
    feedback: Feedback;
    caseData: Case | null;
  }[];
}

export function DashboardClient({
  userName,
  avgScore,
  sessionsCompleted,
  uniqueCases,
  totalTime,
  improvement,
  dimensionAverages,
  recentWithCases,
}: Props) {
  return (
    <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-10 space-y-10">
      {/* Header */}
      <div className="animate-in-up">
        <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-sage">
          Performance Overview
        </p>
        <h1 className="heading-serif text-[clamp(1.75rem,3vw,2.5rem)] font-light tracking-tight mt-2">
          Welcome back, {userName}
        </h1>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 animate-in-up delay-1">
        {[
          {
            label: "Avg Score",
            value: avgScore,
            suffix: "/100",
            icon: Target,
            detail: "Across all attempts",
          },
          {
            label: "Sessions",
            value: sessionsCompleted,
            suffix: "",
            icon: BookOpen,
            detail: `${uniqueCases} unique cases`,
          },
          {
            label: "Practice Time",
            value: totalTime,
            suffix: "m",
            icon: Clock,
            detail: "Total interview time",
          },
          {
            label: "Improvement",
            value: improvement !== null ? `${improvement >= 0 ? "+" : ""}${improvement}` : "—",
            suffix: improvement !== null ? "pts" : "",
            icon: TrendingUp,
            detail: improvement !== null ? "Recent vs earlier sessions" : "Need 4+ sessions",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl bg-card tonal-lift p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <stat.icon className="h-4 w-4 text-muted-foreground/30" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground/40">
                {stat.label}
              </span>
            </div>
            <div>
              <span className="heading-serif text-[28px] font-light tabular-nums">
                {stat.value}
              </span>
              <span className="text-[13px] text-muted-foreground/50 ml-0.5">
                {stat.suffix}
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground/40">{stat.detail}</p>
          </div>
        ))}
      </div>

      {/* Two columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Dimension breakdown */}
        <div className="lg:col-span-5 space-y-5 animate-in-up delay-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/40">
            Dimension Averages
          </p>

          <div className="space-y-4">
            {dimensionAverages.map((dim) => (
              <div key={dim.name} className="space-y-1.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-[12px] font-medium">{dim.name}</span>
                  <span className="text-[12px] font-semibold tabular-nums text-muted-foreground">
                    {dim.avg}
                  </span>
                </div>
                <div className="h-1 w-full rounded-full bg-surface-high overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-1000 ease-out"
                    style={{
                      width: `${dim.avg}%`,
                      background:
                        dim.avg >= 85
                          ? "linear-gradient(90deg, #9dd3aa, #4a7c59)"
                          : dim.avg >= 70
                          ? "linear-gradient(90deg, #c4a66a, #a08540)"
                          : "#c0392b",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/library"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-sage/70 hover:text-sage transition-colors mt-2"
          >
            Browse case library
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>

        {/* Right: Recent activity */}
        <div className="lg:col-span-7 space-y-5 animate-in-up delay-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/40">
            Recent Sessions
          </p>

          <div className="space-y-2">
            {recentWithCases.map(({ feedback: fb, caseData }) => {
              if (!caseData) return null;

              return (
                <Link
                  key={fb.id}
                  href={`/feedback/${fb.caseId}`}
                  className="group flex items-center gap-4 rounded-xl bg-card tonal-lift px-5 py-4 transition-all duration-200 hover:shadow-ambient-sm"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sage-muted shrink-0">
                    <span className="heading-serif text-[16px] font-medium text-sage tabular-nums">
                      {fb.overallScore}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium truncate">
                      {caseData.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground/40 mt-0.5">
                      {caseData.company} &middot; Attempt {fb.attemptNumber}{" "}
                      &middot;{" "}
                      {new Date(fb.attemptDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="hidden sm:flex gap-1">
                      {fb.dimensions.map((d) => (
                        <div
                          key={d.name}
                          className="h-5 w-1 rounded-full"
                          title={`${d.name}: ${d.score}`}
                          style={{
                            backgroundColor:
                              d.score >= 85
                                ? "#4a7c59"
                                : d.score >= 70
                                ? "#c4a66a"
                                : "#c0392b",
                            opacity: 0.5,
                          }}
                        />
                      ))}
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground/20 group-hover:text-sage transition-colors" />
                  </div>
                </Link>
              );
            })}

            {recentWithCases.length === 0 && (
              <div className="rounded-xl bg-card tonal-lift px-5 py-8 text-center">
                <p className="text-[13px] text-muted-foreground/50">
                  No sessions yet. Start practicing in the{" "}
                  <Link href="/library" className="text-sage hover:underline">
                    case library
                  </Link>
                  .
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
