import React, { Suspense, lazy, useEffect, useRef } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { AccessibilityProvider } from "./contexts/AccessibilityContext";
import { ToastProvider } from "./contexts/ToastContext";
import { Layout } from "./components/Layout";
import { BrandedLoader } from "./components/Skeleton";
import { LoginPage } from "./pages/LoginPage";

const CommandCentrePage = lazy(() =>
  import("./pages/CommandCentrePage").then((m) => ({ default: m.CommandCentrePage }))
);
const NetworkIntelligencePage = lazy(() =>
  import("./pages/NetworkIntelligencePage").then((m) => ({ default: m.NetworkIntelligencePage }))
);
const SustainabilityPage = lazy(() =>
  import("./pages/SustainabilityPage").then((m) => ({ default: m.SustainabilityPage }))
);
const InventoryPage = lazy(() =>
  import("./pages/InventoryPage").then((m) => ({ default: m.InventoryPage }))
);
const PredictionsPage = lazy(() =>
  import("./pages/PredictionsPage").then((m) => ({ default: m.PredictionsPage }))
);
const ExpiryPage = lazy(() =>
  import("./pages/ExpiryPage").then((m) => ({ default: m.ExpiryPage }))
);
const RedistributionPage = lazy(() =>
  import("./pages/RedistributionPage").then((m) => ({ default: m.RedistributionPage }))
);
const ProcurementPage = lazy(() =>
  import("./pages/ProcurementPage").then((m) => ({ default: m.ProcurementPage }))
);
const SimulatorPage = lazy(() =>
  import("./pages/SimulatorPage").then((m) => ({ default: m.SimulatorPage }))
);
const NetworkMapPage = lazy(() =>
  import("./pages/NetworkMapPage").then((m) => ({ default: m.NetworkMapPage }))
);
const FacilitiesPage = lazy(() =>
  import("./pages/FacilitiesPage").then((m) => ({ default: m.FacilitiesPage }))
);
const ColdChainPage = lazy(() =>
  import("./pages/ColdChainPage").then((m) => ({ default: m.ColdChainPage }))
);
const ReceivingPage = lazy(() =>
  import("./pages/ReceivingPage").then((m) => ({ default: m.ReceivingPage }))
);
const ImportDataPage = lazy(() =>
  import("./pages/ImportDataPage").then((m) => ({ default: m.ImportDataPage }))
);
const SettingsPage = lazy(() =>
  import("./pages/SettingsPage").then((m) => ({ default: m.SettingsPage }))
);

const ProtectedRoutes: React.FC = () => {
  const { session, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const hadSessionRef = useRef<boolean>(false);

  // Scroll to top cleanly on every route navigation
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [location.pathname]);

  // Reset URL to "/" only when unauthenticated / signed out; preserve deep links when signed in
  useEffect(() => {
    if (loading) return;
    if (!session) {
      hadSessionRef.current = false;
      if (location.pathname !== "/") {
        navigate("/", { replace: true });
      }
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    } else {
      hadSessionRef.current = true;
    }
  }, [session, loading, location.pathname, navigate]);

  if (loading) {
    return <BrandedLoader label="Restoring session..." />;
  }

  if (!session) {
    return <LoginPage />;
  }

  return (
    <Suspense fallback={<BrandedLoader label="Loading workspace..." />}>
      <Routes>
        <Route path="/home" element={<LoginPage />} />
        <Route element={<Layout />}>
          <Route path="/" element={<CommandCentrePage />} />
          <Route path="/network-intelligence" element={<NetworkIntelligencePage />} />
          <Route path="/sustainability" element={<SustainabilityPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/predictions" element={<PredictionsPage />} />
          <Route path="/expiry" element={<ExpiryPage />} />
          <Route path="/redistribution" element={<RedistributionPage />} />
          <Route path="/procurement" element={<ProcurementPage />} />
          <Route path="/simulator" element={<SimulatorPage />} />
          <Route path="/map" element={<NetworkMapPage />} />
          <Route path="/cold-chain" element={<ColdChainPage />} />
          <Route path="/receiving" element={<ReceivingPage />} />
          <Route path="/import" element={<ImportDataPage />} />
          <Route path="/facilities" element={<FacilitiesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AccessibilityProvider>
        <ToastProvider>
          <AuthProvider>
            <ProtectedRoutes />
          </AuthProvider>
        </ToastProvider>
      </AccessibilityProvider>
    </BrowserRouter>
  );
};

export default App;
