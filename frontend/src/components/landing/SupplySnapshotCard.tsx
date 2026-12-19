import React, { useEffect, useState } from "react";
import { CheckCircle2, ChevronRight } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const SNAPSHOT_FORECAST_DATA = [
  { day: "D1", baseline: 210, recovery: null },
  { day: "D3", baseline: 174, recovery: null },
  { day: "D5", baseline: 138, recovery: null },
  { day: "D7", baseline: 102, recovery: 102 },
  { day: "D9", baseline: 66, recovery: 198 },
  { day: "D11", baseline: 30, recovery: 164 },
  { day: "D14", baseline: 0, recovery: 122 },
];

const FACILITY_READINESS = [
  {
    id: "depot",
    name: "Central Depot",
    status: "Surplus Ready",
    badgeClass: "bg-[#EBF3FA]/80 border-[#C4DCF0] text-[#2878B5]",
    detail: "1,180 usable units (+420 above safety buffer) ready for dispatch.",
  },
  {
    id: "district",
    name: "District Hospital",
    status: "Near-Expiry FEFO",
    badgeClass: "bg-[#FDF3E3]/85 border-[#F2DFBE] text-[#9E6B1E]",
    detail: "2 batches expiring within 35 days flagged for FEFO prioritization or transfer.",
  },
  {
    id: "phc",
    name: "Ramanagara PHC",
    status: "Transfer Needed",
    badgeClass: "bg-[#FBECEC]/85 border-[#F2CACA] text-[#B93838]",
    detail: "2.4 days of Amoxicillin cover remaining; +140 unit transfer scheduled on Day 7.",
  },
];

const VALID_FACILITIES = new Set(["depot", "district", "phc"]);

export const SupplySnapshotCard: React.FC = () => {
  const [snapshotTab, setSnapshotTab] = useState<"forecast" | "counterfactual">(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("view") === "counterfactual" ? "counterfactual" : "forecast";
  });
  const [activeFacilityId, setActiveFacilityId] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    const fac = params.get("facility") ?? "";
    return VALID_FACILITIES.has(fac) ? fac : "phc";
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set("view", snapshotTab);
    params.set("facility", activeFacilityId);
    const next = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
    window.history.replaceState(null, "", next);
  }, [snapshotTab, activeFacilityId]);

  const selectedFacility =
    FACILITY_READINESS.find((f) => f.id === activeFacilityId) ?? FACILITY_READINESS[2];

  return (
    <div className="bg-white border border-[#DCE6F0] rounded-2xl p-5 shadow-[0_2px_10px_rgba(18,48,71,0.04)] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#153B63]">
              Regional Supply Intelligence Snapshot
            </span>
            <span className="px-2 py-0.5 rounded bg-[#F4F7FB] border border-[#DCE6F0] text-[10px] font-semibold text-[#526B79]">
              Forecast Preview
            </span>
          </div>
          <div className="text-[11px] text-[#526B79] mt-0.5">
            Amoxicillin 500mg · Baseline depletion vs. Day 7 post-transfer projection (+140u)
          </div>
        </div>

        <div className="inline-flex p-0.5 rounded-lg bg-[#F4F7FB] border border-[#DCE6F0]">
          <button
            type="button"
            onClick={() => setSnapshotTab("forecast")}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
              snapshotTab === "forecast"
                ? "bg-white text-[#153B63] shadow-2xs"
                : "text-[#526B79] hover:text-[#153B63]"
            }`}
          >
            Forecast Curve
          </button>
          <button
            type="button"
            onClick={() => setSnapshotTab("counterfactual")}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
              snapshotTab === "counterfactual"
                ? "bg-white text-[#2878B5] shadow-2xs"
                : "text-[#526B79] hover:text-[#153B63]"
            }`}
          >
            Counterfactuals
          </button>
        </div>
      </div>

      {snapshotTab === "forecast" ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          <div className="md:col-span-7 bg-[#F4F7FB] border border-[#DCE6F0] rounded-xl p-4 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#526B79] mb-2">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#153B63]">
                  <span className="w-3 h-0.5 bg-[#2878B5]" /> Baseline Depletion
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#2B649A]">
                  <span className="w-3 border-t-2 border-dashed border-[#2B649A]" /> Post-Transfer
                </span>
              </div>
              <span className="font-semibold text-[#D69B43]">Safety: 80u · Day 7</span>
            </div>

            <div className="h-[216px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={SNAPSHOT_FORECAST_DATA}
                  margin={{ top: 10, right: 12, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCE6F0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#526B79" }} />
                  <YAxis tick={{ fontSize: 10, fill: "#526B79" }} />
                  <Tooltip
                    contentStyle={{
                      fontSize: "11px",
                      borderRadius: "8px",
                      border: "1px solid #DCE6F0",
                    }}
                  />
                  <ReferenceLine y={80} stroke="#D69B43" strokeDasharray="3 3" />
                  <ReferenceLine x="D7" stroke="#2B649A" strokeDasharray="4 4" />
                  <Line
                    type="linear"
                    dataKey="baseline"
                    name="Baseline Units"
                    stroke="#2878B5"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: "#2878B5" }}
                  />
                  <Line
                    type="linear"
                    dataKey="recovery"
                    name="Post-Transfer Units"
                    stroke="#153B63"
                    strokeWidth={2.5}
                    strokeDasharray="5 4"
                    dot={{ r: 3.5, fill: "#153B63" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="md:col-span-5 flex flex-col space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#526B79]">
                Network Readiness
              </span>
              <span className="text-[10px] font-medium text-[#64748B]">Click to inspect</span>
            </div>
            <div className="grid grid-rows-3 gap-2 flex-1">
              {FACILITY_READINESS.map((fac) => {
                const active = activeFacilityId === fac.id;
                return (
                  <button
                    key={fac.id}
                    type="button"
                    onClick={() => setActiveFacilityId(fac.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all duration-150 flex flex-col justify-center space-y-1 ${
                      active
                        ? "bg-white border-[#2878B5] ring-1 ring-[#2878B5]/20 shadow-[0_2px_8px_rgba(21,59,99,0.06)]"
                        : "bg-[#F8FAFC] border-[#E2E8F0] hover:bg-white hover:border-[#CBD5E1]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#153B63]">{fac.name}</span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold shrink-0 ${fac.badgeClass}`}
                      >
                        {fac.status}
                        <ChevronRight className="w-2.5 h-2.5" />
                      </span>
                    </div>
                    <p className="text-[11px] text-[#475569] leading-snug line-clamp-2">
                      {fac.detail}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-[#FBECEC]/70 border border-[#F2CACA] space-y-1.5">
            <div className="text-[11px] font-bold text-[#B93838]">Scenario A · Do Nothing</div>
            <div className="text-lg font-bold text-[#153B63]">Stockout Day 14</div>
            <p className="text-[11px] text-[#526B79] leading-snug">
              Ramanagara PHC depletes essential stock with 0 units buffered.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#EBF3FA]/85 border border-[#C4DCF0] space-y-1.5">
            <div className="text-[11px] font-bold text-[#2878B5] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Scenario B · Redistribute
            </div>
            <div className="text-lg font-bold text-[#2878B5]">₹0 Spend · ~2.5h</div>
            <p className="text-[11px] text-[#526B79] leading-snug">
              Central Depot transfers 140 units; donor stays above safety buffer.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FDF3E3]/80 border border-[#F2DFBE] space-y-1.5">
            <div className="text-[11px] font-bold text-[#9E6B1E]">Scenario C · Procure Only</div>
            <div className="text-lg font-bold text-[#153B63]">7d Lead Gap</div>
            <p className="text-[11px] text-[#526B79] leading-snug">
              Supplier PO leaves a multi-day coverage gap and adds avoidable spend.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
