import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Play, X } from "lucide-react";
import { apiRequest } from "../lib/api";
import { formatINR } from "../lib/currency";
import { RiskBadge } from "../components/RiskBadge";
import { KpiGridSkeleton, TableSkeleton } from "../components/Skeleton";

interface SimSummary {
  critical_count: number;
  high_risk_count: number;
  transfer_proposals_count: number;
  transfer_units: number;
  procurement_units: number;
  procurement_cost_usd: number;
}

interface SimResult {
  baseline_summary: SimSummary;
  simulated_summary: SimSummary;
  impacted_items: {
    facility_name: string;
    medicine_name: string;
    sku_code: string;
    baseline_days: number | null;
    simulated_days: number | null;
    baseline_risk: string;
    simulated_risk: string;
  }[];
  is_simulated: boolean;
}

export const SimulatorPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const scopedFacility = searchParams.get("facility");
  const scopedMedicine = searchParams.get("medicine");
  const scopedName = searchParams.get("name");
  const initialDemandParam = Number(searchParams.get("demand_multiplier"));
  const initialDemandMult =
    Number.isFinite(initialDemandParam) && initialDemandParam >= 0.1 && initialDemandParam <= 5.0
      ? initialDemandParam
      : 1.5;

  const [demandMult, setDemandMult] = useState(initialDemandMult);
  const [stockPct, setStockPct] = useState(-15);
  const [leadDelta, setLeadDelta] = useState(5);
  const [transitDelay, setTransitDelay] = useState(12);
  const [result, setResult] = useState<SimResult | null>(null);
  const [running, setRunning] = useState(false);
  const [simError, setSimError] = useState<string | null>(null);

  const paramsRef = useRef({ demandMult, stockPct, leadDelta, transitDelay });
  paramsRef.current = { demandMult, stockPct, leadDelta, transitDelay };

  const executeSim = useCallback(async (
    facId: string | null,
    medId: string | null
  ) => {
    const { demandMult: dm, stockPct: sp, leadDelta: ld, transitDelay: td } = paramsRef.current;
    setRunning(true);
    setSimError(null);
    try {
      const res = await apiRequest<SimResult>("/simulator/run", {
        method: "POST",
        body: JSON.stringify({
          facility_id: facId,
          medicine_id: medId,
          demand_multiplier: dm,
          stock_adjustment_pct: sp,
          lead_time_delta_days: ld,
          transit_delay_hours: td,
        }),
      });
      setResult(res);
    } catch (err) {
      setSimError(err instanceof Error ? err.message : "Simulation failed.");
    } finally {
      setRunning(false);
    }
  }, []);

  useEffect(() => {
    if (scopedFacility || scopedMedicine) {
      executeSim(scopedFacility, scopedMedicine);
    }
  }, [scopedFacility, scopedMedicine, executeSim]);

  const runSimulation = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeSim(scopedFacility, scopedMedicine);
  };

  return (
    <div className="space-y-6">
      {(scopedFacility || scopedMedicine) && (
        <div className="bg-[#EBF3FA] border border-[#C4DCF0] rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-xs">
          <div>
            <span className="font-bold text-[#2878B5]">Scoped Stress-Test Active:</span>{" "}
            <span className="font-semibold text-[#153B63]">
              {scopedName || "Selected Facility & Medicine"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#C4DCF0] font-semibold text-[#153B63] hover:bg-[#F4F7FB]"
          >
            <X className="w-3.5 h-3.5" />
            Clear Scope (Network-Wide)
          </button>
        </div>
      )}

      <form onSubmit={runSimulation} className="bg-white border border-[#DCE6F0] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#153B63]">Scenario Stress-Test Parameters</h2>
            <p className="text-xs text-[#526B79]">
              Simulations run strictly in memory and never alter actual database inventory.
            </p>
          </div>
          <button
            type="submit"
            disabled={running}
            className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#2878B5] text-white text-xs font-semibold rounded-[10px] hover:bg-[#153B63] transition-colors disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            {running ? "Simulating..." : "Run What-If Scenario"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div className="p-3 border border-[#DCE6F0] rounded-md">
            <div className="flex justify-between text-xs font-medium mb-2">
              <span>Demand Surge</span>
              <span className="text-[#2878B5] font-bold">{demandMult.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              aria-label="Demand Surge Multiplier"
              min={0.5}
              max={3.0}
              step={0.1}
              value={demandMult}
              onChange={(e) => setDemandMult(Number(e.target.value))}
              className="w-full accent-[#2878B5]"
            />
          </div>

          <div className="p-3 border border-[#DCE6F0] rounded-md">
            <div className="flex justify-between text-xs font-medium mb-2">
              <span>Available Stock Shock</span>
              <span className="text-[#2878B5] font-bold">{stockPct > 0 ? `+${stockPct}%` : `${stockPct}%`}</span>
            </div>
            <input
              type="range"
              aria-label="Available Stock Shock Percentage"
              min={-60}
              max={100}
              step={5}
              value={stockPct}
              onChange={(e) => setStockPct(Number(e.target.value))}
              className="w-full accent-[#2878B5]"
            />
          </div>

          <div className="p-3 border border-[#DCE6F0] rounded-md">
            <div className="flex justify-between text-xs font-medium mb-2">
              <span>Supplier Lead Time Delta</span>
              <span className="text-[#2878B5] font-bold">{leadDelta > 0 ? `+${leadDelta}d` : `${leadDelta}d`}</span>
            </div>
            <input
              type="range"
              aria-label="Supplier Lead Time Delta Days"
              min={-5}
              max={21}
              step={1}
              value={leadDelta}
              onChange={(e) => setLeadDelta(Number(e.target.value))}
              className="w-full accent-[#2878B5]"
            />
          </div>

          <div className="p-3 border border-[#DCE6F0] rounded-md">
            <div className="flex justify-between text-xs font-medium mb-2">
              <span>Transport Delay</span>
              <span className="text-[#2878B5] font-bold">+{transitDelay}h</span>
            </div>
            <input
              type="range"
              aria-label="Transport Delay Hours"
              min={0}
              max={72}
              step={4}
              value={transitDelay}
              onChange={(e) => setTransitDelay(Number(e.target.value))}
              className="w-full accent-[#2878B5]"
            />
          </div>
        </div>
      </form>

      {simError && (
        <div className="p-3.5 rounded-xl bg-[#FBECEC] border border-[#F2CACA] text-xs text-[#B93838]">
          {simError}
        </div>
      )}

      {running ? (
        <div className="space-y-5">
          <KpiGridSkeleton count={4} />
          <TableSkeleton rows={6} cols={6} />
        </div>
      ) : result && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#DCE6F0] rounded-xl p-4">
              <div className="text-xs text-[#526B79]">Critical Stockouts</div>
              <div className="mt-1 text-xl font-bold text-[#B93838]">
                {result.baseline_summary.critical_count} → {result.simulated_summary.critical_count}
              </div>
            </div>
            <div className="bg-white border border-[#DCE6F0] rounded-xl p-4">
              <div className="text-xs text-[#526B79]">High-Risk SKUs</div>
              <div className="mt-1 text-xl font-bold text-[#D69B43]">
                {result.baseline_summary.high_risk_count} → {result.simulated_summary.high_risk_count}
              </div>
            </div>
            <div className="bg-white border border-[#DCE6F0] rounded-xl p-4">
              <div className="text-xs text-[#526B79]">Redistribution Units Needed</div>
              <div className="mt-1 text-xl font-bold text-[#2878B5]">
                {result.baseline_summary.transfer_units} → {result.simulated_summary.transfer_units}
              </div>
            </div>
            <div className="bg-white border border-[#DCE6F0] rounded-xl p-4">
              <div className="text-xs text-[#526B79]">Procurement Spend Impact</div>
              <div className="mt-1 text-xl font-bold text-[#2B649A]">
                {formatINR(result.baseline_summary.procurement_cost_usd)} →{" "}
                {formatINR(result.simulated_summary.procurement_cost_usd)}
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#DCE6F0] rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-[#DCE6F0] text-sm font-semibold">
              Impacted Facility-Medicine Pairs ({result.impacted_items.length})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F7FB] border-b border-[#DCE6F0] text-[#526B79]">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Medicine</th>
                    <th className="px-4 py-2.5 font-medium">Facility</th>
                    <th className="px-4 py-2.5 font-medium text-right">Baseline Days</th>
                    <th className="px-4 py-2.5 font-medium text-right">Projected Days</th>
                    <th className="px-4 py-2.5 font-medium">Baseline Risk</th>
                    <th className="px-4 py-2.5 font-medium">Projected Risk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE6F0]">
                  {result.impacted_items.map((item) => (
                    <tr key={`${item.facility_name}-${item.sku_code}`}>
                      <td className="px-4 py-2.5 font-semibold">{item.medicine_name}</td>
                      <td className="px-4 py-2.5 text-[#526B79]">{item.facility_name}</td>
                      <td className="px-4 py-2.5 text-right">{item.baseline_days ?? "—"}d</td>
                      <td className="px-4 py-2.5 text-right font-semibold">{item.simulated_days ?? "—"}d</td>
                      <td className="px-4 py-2.5"><RiskBadge level={item.baseline_risk} /></td>
                      <td className="px-4 py-2.5"><RiskBadge level={item.simulated_risk} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
