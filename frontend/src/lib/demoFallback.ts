import type { CommandCentreData } from "../types/domain";

const MOCK_MODE_KEY = "medisync_render_mock_mode";
const MOCK_MODE_EVENT = "medisync-mock-mode-change";

export function isMockDataMode(): boolean {
  try {
    return window.sessionStorage.getItem(MOCK_MODE_KEY) === "true";
  } catch {
    return false;
  }
}

export function setMockDataMode(enabled: boolean): void {
  try {
    if (enabled) {
      window.sessionStorage.setItem(MOCK_MODE_KEY, "true");
    } else {
      window.sessionStorage.removeItem(MOCK_MODE_KEY);
    }
  } catch {
    // ignore storage errors in restricted contexts
  }
  window.dispatchEvent(new CustomEvent(MOCK_MODE_EVENT, { detail: enabled }));
}

export function subscribeMockDataMode(listener: (enabled: boolean) => void): () => void {
  const handler = (event: Event) => {
    const custom = event as CustomEvent<boolean>;
    listener(Boolean(custom.detail));
  };
  window.addEventListener(MOCK_MODE_EVENT, handler);
  return () => window.removeEventListener(MOCK_MODE_EVENT, handler);
}

const MOCK_COMMAND_CENTRE: CommandCentreData = {
  kpis: {
    connected_facilities: 4,
    total_medicine_skus: 20,
    total_available_inventory: 107704,
    critical_stockouts: 3,
    high_risk_stockouts: 4,
    approaching_expiry_batches: 6,
    pending_redistribution_proposals: 5,
    procurement_requirements_count: 4,
    procurement_estimated_cost_usd: 3440,
    potential_wastage_units: 920,
    potential_wastage_value_usd: 1180,
  },
  facility_comparison: [
    {
      facility_id: "fac-depot-01",
      name: "Central Regional Medical Depot (Mock-Up)",
      code: "FAC-DEPOT-01",
      facility_type: "REGIONAL_DEPOT",
      district: "Bengaluru Urban",
      latitude: 12.9716,
      longitude: 77.5946,
      is_simulated_coords: true,
      total_usable_stock: 49200,
      critical_skus: 0,
      high_risk_skus: 1,
      approaching_expiry_batches: 2,
      health_status: "HEALTHY",
    },
    {
      facility_id: "fac-dh-02",
      name: "North District General Hospital (Mock-Up)",
      code: "FAC-DH-02",
      facility_type: "DISTRICT_HOSPITAL",
      district: "Chikkaballapur",
      latitude: 13.4355,
      longitude: 77.7315,
      is_simulated_coords: true,
      total_usable_stock: 32400,
      critical_skus: 0,
      high_risk_skus: 1,
      approaching_expiry_batches: 2,
      health_status: "HEALTHY",
    },
    {
      facility_id: "fac-chc-03",
      name: "Kolar Community Health Centre (Mock-Up)",
      code: "FAC-CHC-03",
      facility_type: "CHC",
      district: "Kolar",
      latitude: 13.1362,
      longitude: 78.1292,
      is_simulated_coords: true,
      total_usable_stock: 16800,
      critical_skus: 1,
      high_risk_skus: 1,
      approaching_expiry_batches: 1,
      health_status: "AT_RISK",
    },
    {
      facility_id: "fac-phc-04",
      name: "Ramanagara Rural PHC (Mock-Up)",
      code: "FAC-PHC-04",
      facility_type: "PHC",
      district: "Ramanagara",
      latitude: 12.7209,
      longitude: 77.2799,
      is_simulated_coords: true,
      total_usable_stock: 9304,
      critical_skus: 2,
      high_risk_skus: 1,
      approaching_expiry_batches: 1,
      health_status: "CRITICAL",
    },
  ],
  top_risks: [
    {
      facility_id: "fac-phc-04",
      facility_name: "Ramanagara Rural PHC",
      medicine_id: "med-amox",
      medicine_name: "Amoxicillin 500mg",
      sku_code: "NLEM-AMX-500",
      usable_stock: 102,
      reserved_stock: 0,
      safety_stock: 80,
      forecast_daily_demand: 42,
      demand_std_dev: 6.4,
      demand_cv: 0.15,
      supplier_lead_time_days: 7,
      reorder_point: 374,
      days_of_stock: 2.4,
      predicted_stockout_date: "2026-12-22",
      risk_level: "CRITICAL",
      explanation: "Mock-up preview: 2.4 days of cover left; 140u transfer proposed from Central Depot.",
      historical_series: [
        { date: "D-6", consumption: 40 },
        { date: "D-4", consumption: 44 },
        { date: "D-2", consumption: 41 },
        { date: "D0", consumption: 43 },
      ],
      projected_series: [
        { date: "D+1", projected_stock: 60, projected_demand: 42, safety_stock: 80 },
        { date: "D+2", projected_stock: 18, projected_demand: 42, safety_stock: 80 },
      ],
    },
    {
      facility_id: "fac-phc-04",
      facility_name: "Ramanagara Rural PHC",
      medicine_id: "med-ors",
      medicine_name: "Oral Rehydration Salts (ORS)",
      sku_code: "NLEM-ORS-20",
      usable_stock: 76,
      reserved_stock: 0,
      safety_stock: 90,
      forecast_daily_demand: 38,
      demand_std_dev: 5.1,
      demand_cv: 0.13,
      supplier_lead_time_days: 5,
      reorder_point: 280,
      days_of_stock: 2.0,
      predicted_stockout_date: "2026-12-21",
      risk_level: "CRITICAL",
      explanation: "Mock-up preview: Below safety stock; eligible for inter-facility dispatch.",
      historical_series: [],
      projected_series: [],
    },
  ],
  top_proposals: [
    {
      proposal_key: "mock-prop-1",
      source_facility_id: "fac-depot-01",
      source_facility_name: "Central Regional Medical Depot",
      destination_facility_id: "fac-phc-04",
      destination_facility_name: "Ramanagara Rural PHC",
      medicine_id: "med-amox",
      medicine_name: "Amoxicillin 500mg",
      sku_code: "NLEM-AMX-500",
      batch_id: "batch-amx-101",
      batch_number: "AMX-2612-A",
      batch_expiry_date: "2027-03-15",
      quantity: 140,
      donor_usable_before: 1180,
      donor_usable_after: 1040,
      donor_safety_stock: 760,
      recipient_days_before: 2.4,
      recipient_days_after: 5.8,
      distance_km: 48.2,
      estimated_transit_hours: 2.5,
      priority: "CRITICAL",
      score: 94.5,
      justification: "Protects donor safety stock while preventing Day-3 PHC stockout.",
    },
  ],
  alerts: [
    {
      id: "mock-alert-1",
      facility_id: "fac-phc-04",
      alert_type: "STOCKOUT_RISK",
      severity: "CRITICAL",
      title: "Amoxicillin 500mg low cover (Mock-Up)",
      message: "2.4 days of stock remaining at Ramanagara Rural PHC.",
      created_at: new Date().toISOString(),
    },
  ],
};

export function getMockApiResponse<T>(path: string): T | null {
  const cleanPath = path.split("?")[0];

  if (cleanPath === "/command-centre") {
    return MOCK_COMMAND_CENTRE as T;
  }
  if (cleanPath === "/network-intelligence") {
    return {
      summary: {
        ranked_interventions_count: 5,
        total_units_redistributable: 1420,
        total_wastage_avoided_usd: 1180,
        total_po_cost_avoided_usd: 2940,
        cascading_risks_detected: 0,
      },
      interventions: [],
    } as T;
  }
  if (cleanPath === "/predictions") {
    return { predictions: MOCK_COMMAND_CENTRE.top_risks } as T;
  }
  if (cleanPath === "/expiry") {
    return { items: [], summary: { total_batches: 0, potential_wastage_units: 0 } } as T;
  }
  if (cleanPath === "/redistribution/proposals") {
    return { proposals: MOCK_COMMAND_CENTRE.top_proposals } as T;
  }
  if (cleanPath === "/transfers") {
    return { transfers: [] } as T;
  }
  if (cleanPath === "/procurement/recommendations") {
    return { recommendations: [], purchase_orders: [] } as T;
  }
  if (cleanPath === "/facilities") {
    return {
      facilities: MOCK_COMMAND_CENTRE.facility_comparison.map((f) => ({
        id: f.facility_id,
        code: f.code,
        name: f.name,
        facility_type: f.facility_type,
        region: "Karnataka",
        district: f.district,
        latitude: f.latitude,
        longitude: f.longitude,
        is_simulated_coords: true,
        capacity_units: 60000,
        is_active: true,
      })),
    } as T;
  }
  if (cleanPath === "/inventory") {
    return { items: [], batches: [] } as T;
  }
  if (cleanPath === "/alerts") {
    return { alerts: MOCK_COMMAND_CENTRE.alerts } as T;
  }
  if (cleanPath === "/cold-chain/readings") {
    return { readings: [], excursions: [] } as T;
  }
  if (cleanPath === "/sustainability") {
    return {
      wastage_avoided_units: 920,
      wastage_avoided_usd: 1180,
      stockout_risk_reduction_pct: 64,
      redistributed_units: 1420,
      procurement_savings_usd: 2940,
      timeline: [],
    } as T;
  }

  return null;
}
