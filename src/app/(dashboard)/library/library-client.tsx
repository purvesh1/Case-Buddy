"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { FilterBar } from "@/components/library/filter-bar";
import { CaseGrid } from "@/components/library/case-grid";
import type { CaseFilterOptions } from "@/db/queries/cases";
import type { Case, CaseType, CaseDifficulty, Company } from "@/types";

function paginationRange(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const items: (number | "...")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) items.push("...");
  for (let i = start; i <= end; i++) items.push(i);
  if (end < total - 1) items.push("...");
  items.push(total);
  return items;
}

interface Props {
  cases: Case[];
  total: number;
  initialSearch: string;
  initialCompanies: Company[];
  initialTypes: CaseType[];
  initialDifficulties: CaseDifficulty[];
  initialPage: number;
  pageSize: number;
  filterOptions: CaseFilterOptions;
}

export function LibraryClient({
  cases,
  total,
  initialSearch,
  initialCompanies,
  initialTypes,
  initialDifficulties,
  initialPage,
  pageSize,
  filterOptions,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const totalPages = Math.ceil(total / pageSize);

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      }
      // Reset page when filters change (unless we're explicitly setting page)
      if (!("page" in updates)) {
        params.delete("page");
      }
      router.push(`/library?${params.toString()}`);
    },
    [router, searchParams]
  );

  return (
    <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-10 space-y-8">
      {/* Header */}
      <div className="max-w-2xl space-y-3 animate-in-up">
        <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-sage">
          Curated Collection
        </p>
        <h1 className="heading-serif text-[clamp(1.75rem,3vw,2.5rem)] font-light tracking-tight">
          Case Library
        </h1>
        <p className="text-[14px] leading-relaxed text-muted-foreground max-w-lg">
          Practice with cases sourced from top-tier consulting firms. Each case
          includes structured exhibits and AI-powered feedback.
        </p>
      </div>

      {/* Filters */}
      <div className="animate-in-up delay-1">
        <FilterBar
          search={initialSearch}
          onSearchChange={(v) => updateParams({ search: v || null })}
          selectedCompanies={initialCompanies}
          onCompaniesChange={(v) =>
            updateParams({ companies: v.length > 0 ? v.join(",") : null })
          }
          selectedTypes={initialTypes}
          onTypesChange={(v) =>
            updateParams({ types: v.length > 0 ? v.join(",") : null })
          }
          selectedDifficulties={initialDifficulties}
          onDifficultiesChange={(v) =>
            updateParams({ difficulties: v.length > 0 ? v.join(",") : null })
          }
          onClear={() =>
            router.push("/library")
          }
          companies={filterOptions.companies as Company[]}
          types={filterOptions.types as CaseType[]}
          difficulties={filterOptions.difficulties as CaseDifficulty[]}
        />
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-[12px] text-muted-foreground/50">
          {total} case{total !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Grid */}
      <CaseGrid cases={cases} />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1 pt-4">
          <button
            onClick={() =>
              updateParams({
                page:
                  initialPage > 1 ? String(initialPage - 1) : null,
              })
            }
            disabled={initialPage <= 1}
            aria-label="Previous page"
            className="px-3 py-1.5 rounded-lg text-[12px] text-muted-foreground/50 hover:text-foreground disabled:opacity-20 transition-colors"
          >
            Prev
          </button>
          {paginationRange(initialPage, totalPages).map((item, i) =>
            item === "..." ? (
              <span
                key={`ellipsis-${i}`}
                className="h-7 w-7 flex items-center justify-center text-[12px] text-muted-foreground/30"
              >
                ...
              </span>
            ) : (
              <button
                key={item}
                onClick={() =>
                  updateParams({ page: item > 1 ? String(item) : null })
                }
                aria-label={`Page ${item}`}
                aria-current={item === initialPage ? "page" : undefined}
                className={`h-7 w-7 rounded-lg text-[12px] font-medium transition-all duration-200 ${
                  item === initialPage
                    ? "bg-sage/10 text-sage"
                    : "text-muted-foreground/40 hover:text-foreground"
                }`}
              >
                {item}
              </button>
            )
          )}
          <button
            onClick={() =>
              updateParams({
                page:
                  initialPage < totalPages
                    ? String(initialPage + 1)
                    : String(totalPages),
              })
            }
            disabled={initialPage >= totalPages}
            aria-label="Next page"
            className="px-3 py-1.5 rounded-lg text-[12px] text-muted-foreground/50 hover:text-foreground disabled:opacity-20 transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
