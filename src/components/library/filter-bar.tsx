"use client";

import { useState, useEffect } from "react";
import { Search, X, SlidersHorizontal, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatLabel } from "@/lib/format";
import { useDebounce } from "@/hooks/use-debounce";
import type { CaseType, CaseDifficulty, Company } from "@/types";

interface FilterBarProps {
  search: string;
  onSearchChange: (v: string) => void;
  selectedCompanies: Company[];
  onCompaniesChange: (v: Company[]) => void;
  selectedTypes: CaseType[];
  onTypesChange: (v: CaseType[]) => void;
  selectedDifficulties: CaseDifficulty[];
  onDifficultiesChange: (v: CaseDifficulty[]) => void;
  onClear: () => void;
  companies: Company[];
  types: CaseType[];
  difficulties: CaseDifficulty[];
}

function ChipToggle({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "text-[11px] font-medium rounded-md px-2.5 py-1 transition-all duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sage/50",
        active
          ? "bg-sage/10 text-sage"
          : "text-muted-foreground/60 hover:text-muted-foreground hover:bg-surface-high"
      )}
    >
      {label}
    </button>
  );
}

export function FilterBar({
  search,
  onSearchChange,
  selectedCompanies,
  onCompaniesChange,
  selectedTypes,
  onTypesChange,
  selectedDifficulties,
  onDifficultiesChange,
  onClear,
  companies,
  types,
  difficulties,
}: FilterBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(search);
  const debouncedSearch = useDebounce(localSearch, 300);

  // Sync debounced value upstream
  useEffect(() => {
    if (debouncedSearch !== search) {
      onSearchChange(debouncedSearch);
    }
  }, [debouncedSearch, search, onSearchChange]);

  // Sync external search changes (e.g. clear button) back to local state
  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  const hasFilters =
    search || selectedCompanies.length > 0 || selectedTypes.length > 0 || selectedDifficulties.length > 0;

  const activeCount =
    selectedCompanies.length + selectedTypes.length + selectedDifficulties.length;

  const toggleCompany = (c: Company) => {
    onCompaniesChange(
      selectedCompanies.includes(c)
        ? selectedCompanies.filter((x) => x !== c)
        : [...selectedCompanies, c]
    );
  };

  const toggleType = (t: CaseType) => {
    onTypesChange(
      selectedTypes.includes(t)
        ? selectedTypes.filter((x) => x !== t)
        : [...selectedTypes, t]
    );
  };

  const toggleDifficulty = (d: CaseDifficulty) => {
    onDifficultiesChange(
      selectedDifficulties.includes(d)
        ? selectedDifficulties.filter((x) => x !== d)
        : [...selectedDifficulties, d]
    );
  };

  return (
    <div className="space-y-0">
      {/* Search + filter toggle row */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search by title, company, or industry..."
            className="w-full h-9 rounded-lg bg-surface-high/50 pl-9 pr-4 text-[13px] text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-sage/30 transition-all duration-200"
          />
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className={cn(
            "flex items-center gap-1.5 h-9 px-3 rounded-lg text-[12px] font-medium transition-all duration-200",
            isOpen || activeCount > 0
              ? "bg-sage/10 text-sage"
              : "bg-surface-high/50 text-muted-foreground/60 hover:text-muted-foreground"
          )}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters
          {activeCount > 0 && (
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-sage text-[9px] font-bold text-white">
              {activeCount}
            </span>
          )}
          <ChevronDown
            className={cn(
              "h-3 w-3 transition-transform duration-200",
              isOpen && "rotate-180"
            )}
          />
        </button>

        {hasFilters && (
          <button
            onClick={onClear}
            className="flex items-center gap-1 text-[11px] text-muted-foreground/40 hover:text-muted-foreground transition-colors"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      {/* Collapsible filter panel */}
      <div
        className={cn(
          "overflow-hidden transition-all duration-300 ease-out",
          isOpen ? "max-h-[200px] opacity-100 mt-3" : "max-h-0 opacity-0"
        )}
      >
        <div className="rounded-xl bg-surface-low/50 p-4 space-y-3">
          {/* Companies */}
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/40 w-12 shrink-0">
              Firm
            </span>
            {companies.map((c) => (
              <ChipToggle
                key={c}
                label={c}
                active={selectedCompanies.includes(c)}
                onClick={() => toggleCompany(c)}
              />
            ))}
          </div>

          {/* Types */}
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/40 w-12 shrink-0">
              Type
            </span>
            {types.map((t) => (
              <ChipToggle
                key={t}
                label={formatLabel(t)}
                active={selectedTypes.includes(t)}
                onClick={() => toggleType(t)}
              />
            ))}
          </div>

          {/* Difficulty */}
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/40 w-12 shrink-0">
              Level
            </span>
            {difficulties.map((d) => (
              <ChipToggle
                key={d}
                label={formatLabel(d)}
                active={selectedDifficulties.includes(d)}
                onClick={() => toggleDifficulty(d)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
