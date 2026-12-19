import React, { useState } from "react";
import { Clock, Database, RefreshCw } from "lucide-react";
import { setMockDataMode } from "../lib/demoFallback";

interface ServiceStatusStateProps {
  title?: string;
  message: string;
  onRetry: () => Promise<void> | void;
}

export const ServiceStatusState: React.FC<ServiceStatusStateProps> = ({
  title = "There is a Render Cold Start",
  message,
  onRetry,
}) => {
  const [retrying, setRetrying] = useState(false);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      setMockDataMode(false);
      await onRetry();
    } finally {
      setRetrying(false);
    }
  };

  const handleUseMockData = async () => {
    setMockDataMode(true);
    await onRetry();
  };

  return (
    <div className="bg-white border border-[#DCE6F0] rounded-2xl p-8 max-w-xl mx-auto my-6 text-center shadow-[0_4px_16px_rgba(18,48,71,0.05)] space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-[#EBF3FA] border border-[#C4DCF0] text-[#2878B5] flex items-center justify-center mx-auto">
        <Clock className="w-5 h-5" />
      </div>
      <div className="space-y-1.5">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EBF3FA] border border-[#C4DCF0] text-[#153B63] text-[10px] font-semibold">
          Render is starting in a few minutes
        </span>
        <h2 className="text-base font-bold text-[#153B63]">{title}</h2>
        <p className="text-xs text-[#526B79] leading-relaxed max-w-md mx-auto">{message}</p>
      </div>
      <div className="pt-1 flex flex-wrap justify-center gap-2.5">
        <button
          type="button"
          disabled={retrying}
          onClick={handleRetry}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#153B63] text-white text-xs font-semibold rounded-[10px] hover:bg-[#0B1F3A] disabled:opacity-60 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${retrying ? "animate-spin" : ""}`} />
          {retrying ? "Waking Render..." : "Wait & Retry Render"}
        </button>
        <button
          type="button"
          disabled={retrying}
          onClick={handleUseMockData}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#EBF3FA] text-[#153B63] border border-[#C4DCF0] text-xs font-semibold rounded-[10px] hover:bg-[#DCEAF7] disabled:opacity-60 transition-colors"
        >
          <Database className="w-3.5 h-3.5 text-[#2878B5]" />
          Show Mock-Up Data Instead
        </button>
      </div>
    </div>
  );
};
