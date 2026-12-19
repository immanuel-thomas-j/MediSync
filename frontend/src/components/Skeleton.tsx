import React, { useEffect, useState } from "react";

export const BrandedLoader: React.FC<{ label?: string }> = ({
  label = "Loading workspace...",
}) => (
  <div className="fixed inset-0 z-50 overflow-hidden bg-[#F8FAFC] flex items-center justify-center p-6">
    <div className="w-full max-w-[260px] flex flex-col items-center gap-4">
      <div className="flex items-center gap-3">
        <img src="/favicon.svg" alt="MediSync" className="w-9 h-9 rounded-xl shrink-0" />
        <div>
          <div className="text-base font-bold text-[#0B1F3A] leading-tight">MediSync</div>
          <div className="text-[11px] font-semibold text-[#2878B5]">Clinical Supply Cloud</div>
        </div>
      </div>
      <div className="w-full h-1 bg-[#E2E8F0] rounded-full overflow-hidden">
        <div className="h-full w-2/5 bg-[#2878B5] rounded-full animate-ms-slide" />
      </div>
      <span className="text-[11px] font-medium text-[#64748B]">{label}</span>
    </div>
  </div>
);

export const ColdStartLoadingBanner: React.FC<{ label?: string }> = ({
  label = "Loading live facility snapshots & forecasts...",
}) => {
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const isSlow = elapsedSec >= 4;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl border text-xs ${
        isSlow
          ? "bg-[#EBF3FA] border-[#2878B5]/40 text-[#153B63]"
          : "bg-[#EBF3FA]/80 border-[#C4DCF0] text-[#153B63]"
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span
          className={`w-2 h-2 rounded-full animate-ping ${
            isSlow ? "bg-[#2878B5]" : "bg-[#2878B5]"
          }`}
        />
        <span className="font-semibold">
          {isSlow
            ? "There is a Render cold start — Render is starting in a few minutes (typically 1–2 min)..."
            : label}
        </span>
      </div>
      <span className="font-mono text-[11px] opacity-80">{elapsedSec}s elapsed</span>
    </div>
  );
};

export const Skeleton: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div
    aria-hidden="true"
    className={`animate-pulse rounded-lg bg-[#DCE6F0]/75 ${className}`}
  />
);

export const KpiGridSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="bg-white border border-[#DCE6F0] rounded-xl p-4 space-y-3 shadow-[0_1px_2px_rgba(18,48,71,0.04)]"
      >
        <div className="flex items-center justify-between">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-5 w-5 rounded-md" />
        </div>
        <Skeleton className="h-7 w-24" />
        <Skeleton className="h-3 w-40" />
      </div>
    ))}
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number; cols?: number }> = ({
  rows = 6,
  cols = 6,
}) => (
  <div className="bg-white border border-[#DCE6F0] rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(18,48,71,0.04)]">
    <div className="bg-[#F4F7FB] border-b border-[#DCE6F0] px-4 py-3 flex gap-4">
      {Array.from({ length: cols }).map((_, c) => (
        <Skeleton key={c} className="h-3 flex-1" />
      ))}
    </div>
    <div className="divide-y divide-[#DCE6F0]">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="px-4 py-3.5 flex items-center gap-4">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className={`h-3.5 flex-1 ${c === 0 ? "max-w-[180px]" : ""}`} />
          ))}
        </div>
      ))}
    </div>
  </div>
);

export const ChartPanelSkeleton: React.FC<{ heightClass?: string }> = ({
  heightClass = "h-64",
}) => (
  <div className="bg-white border border-[#DCE6F0] rounded-xl p-5 space-y-4 shadow-[0_1px_2px_rgba(18,48,71,0.04)]">
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="h-3 w-64" />
      </div>
      <Skeleton className="h-6 w-24 rounded-md" />
    </div>
    <Skeleton className={`w-full ${heightClass}`} />
  </div>
);
