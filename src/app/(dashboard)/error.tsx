"use client";

import { useEffect } from "react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center px-6">
      <div className="max-w-md text-center space-y-4">
        <h2 className="heading-serif text-[24px] font-light tracking-tight">
          Something went wrong
        </h2>
        <p className="text-[13px] text-muted-foreground/60">
          We couldn&apos;t load this page. This might be a temporary connection
          issue.
        </p>
        <button
          onClick={reset}
          className="gradient-primary text-white rounded-lg px-4 py-2 text-[12px] font-medium hover:opacity-90 transition-opacity"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
