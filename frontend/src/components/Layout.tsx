import React, { Suspense, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  Bell,
  Building2,
  ChevronDown,
  Clock,
  GitBranch,
  Home,
  Languages,
  Leaf,
  LogOut,
  MapPin,
  Menu,
  Package,
  ScanBarcode,
  Settings,
  ShoppingCart,
  Sliders,
  ThermometerSnowflake,
  Upload,
  X,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { INDIAN_LANGUAGES, type IndianLanguageCode, useAccessibility } from "../contexts/AccessibilityContext";
import { CustomSelect } from "./CustomSelect";
import { FloatingAssistantWidget } from "./FloatingAssistantWidget";
import { supabase } from "../lib/supabase";
import { clearApiCache } from "../lib/api";
import { isMockDataMode, setMockDataMode, subscribeMockDataMode } from "../lib/demoFallback";
import { KpiGridSkeleton, TableSkeleton } from "./Skeleton";

interface NavItem {
  to: string;
  labelKey:
    | "nav.commandCentre"
    | "nav.inventory"
    | "nav.stockout"
    | "nav.expiry"
    | "nav.transfers"
    | "nav.procurement"
    | "nav.receiving"
    | "nav.import"
    | "nav.network"
    | "nav.map"
    | "nav.coldChain"
    | "nav.facilities"
    | "nav.sustainability"
    | "nav.simulator"
    | "nav.settings";
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

const COMMAND_CENTRE_ITEM: NavItem = {
  to: "/",
  labelKey: "nav.commandCentre",
  label: "Command Centre",
  description: "Network-wide KPIs, stockout alerts, and facility health",
  icon: Activity,
};

const NAV_GROUPS: NavGroup[] = [
  {
    id: "operations",
    label: "INVENTORY & OPERATIONS",
    items: [
      {
        to: "/inventory",
        labelKey: "nav.inventory",
        label: "Multi-Facility Inventory",
        description: "View and adjust stock batches across facilities",
        icon: Package,
      },
      {
        to: "/predictions",
        labelKey: "nav.stockout",
        label: "Stockout Intelligence",
        description: "SES + moving-average demand forecasts and reorder points",
        icon: AlertTriangle,
      },
      {
        to: "/expiry",
        labelKey: "nav.expiry",
        label: "Expiry & FEFO",
        description: "Track near-expiry batches and FEFO wastage risk",
        icon: Clock,
      },
      {
        to: "/redistribution",
        labelKey: "nav.transfers",
        label: "Smart Redistribution",
        description: "Propose, approve, dispatch, and complete stock transfers",
        icon: ArrowLeftRight,
      },
      {
        to: "/procurement",
        labelKey: "nav.procurement",
        label: "Procurement Plan",
        description: "Redistribution-netted purchase orders and supplier lead times",
        icon: ShoppingCart,
      },
      {
        to: "/receiving",
        labelKey: "nav.receiving",
        label: "Dock Receiving (GS1)",
        description: "Scan GS1/EAN-13 barcodes to receive incoming batches",
        icon: ScanBarcode,
      },
      {
        to: "/import",
        labelKey: "nav.import",
        label: "Import & NLEM Master",
        description: "Upload facility CSV/XLSX stock & browse NLEM 2022 reference",
        icon: Upload,
      },
    ],
  },
  {
    id: "network",
    label: "NETWORK MANAGEMENT",
    items: [
      {
        to: "/network-intelligence",
        labelKey: "nav.network",
        label: "Network Intelligence",
        description: "Surge-safe donor buffers and counterfactual interventions",
        icon: GitBranch,
      },
      {
        to: "/map",
        labelKey: "nav.map",
        label: "Facility Network Map",
        description: "Geospatial view of clinics, depots, and transfer routes",
        icon: MapPin,
      },
      {
        to: "/cold-chain",
        labelKey: "nav.coldChain",
        label: "Cold-Chain Monitor",
        description: "WHO 2-8C excursion telemetry and batch quarantine",
        icon: ThermometerSnowflake,
      },
      {
        to: "/facilities",
        labelKey: "nav.facilities",
        label: "Facilities",
        description: "Manage connected clinics, hospitals, and regional depots",
        icon: Building2,
      },
    ],
  },
  {
    id: "insights",
    label: "INSIGHTS & PLANNING",
    items: [
      {
        to: "/sustainability",
        labelKey: "nav.sustainability",
        label: "Sustainability Impact",
        description: "Projected expiry waste avoided and procurement savings",
        icon: Leaf,
      },
      {
        to: "/simulator",
        labelKey: "nav.simulator",
        label: "What-If Simulator",
        description: "Non-mutating demand surge and disruption stress-testing",
        icon: Sliders,
      },
      {
        to: "/settings",
        labelKey: "nav.settings",
        label: "Settings & Users",
        description: "Account profile, role permissions, and system configuration",
        icon: Settings,
      },
    ],
  },
];

const ROUTE_TITLES: Record<string, string> = {
  "/": "Operations Command Centre",
  "/network-intelligence": "Network Intelligence Engine",
  "/sustainability": "Sustainability & Waste Prevention",
  "/inventory": "Multi-Facility Inventory",
  "/predictions": "Predictive Stockout Intelligence",
  "/expiry": "Expiry Intelligence (FEFO)",
  "/redistribution": "Smart Redistribution Engine",
  "/procurement": "Intelligent Procurement",
  "/simulator": "What-If Supply Chain Simulator",
  "/map": "Facility Network Map",
  "/cold-chain": "Cold-Chain Excursion Monitor",
  "/receiving": "GS1 / EAN-13 Dock Receiving",
  "/import": "Facility Import & NLEM 2022 Master",
  "/facilities": "Facility Management",
  "/settings": "Settings & User Management",
};

export const Layout: React.FC = () => {
  const { profile, signOut } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const a11yContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!a11yOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (a11yContainerRef.current && !a11yContainerRef.current.contains(event.target as Node)) {
        setA11yOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setA11yOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [a11yOpen]);
  const [unreadAlerts, setUnreadAlerts] = useState<number>(0);
  const [alertsSeen, setAlertsSeen] = useState<boolean>(false);
  const [signingOut, setSigningOut] = useState(false);
  const [mockMode, setMockMode] = useState<boolean>(() => isMockDataMode());

  useEffect(() => subscribeMockDataMode(setMockMode), []);
  const {
    settings: a11y,
    currentLanguage,
    setLanguage,
    setFontScale,
    setHighContrast,
    setReducedMotion,
    setReadableSpacing,
    resetDefaults,
    t,
  } = useAccessibility();

  const findActiveGroupId = (pathname: string): string | null => {
    const found = NAV_GROUPS.find((g) =>
      g.items.some((item) => (item.to === "/" ? pathname === "/" : pathname.startsWith(item.to)))
    );
    return found?.id ?? null;
  };

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => {
    const activeId = findActiveGroupId(location.pathname) ?? "operations";
    return {
      operations: activeId === "operations",
      network: activeId === "network",
      insights: activeId === "insights",
    };
  });

  useEffect(() => {
    const activeId = findActiveGroupId(location.pathname);
    if (activeId) {
      setExpandedGroups({
        operations: activeId === "operations",
        network: activeId === "network",
        insights: activeId === "insights",
      });
    }
  }, [location.pathname]);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
  }, [location.pathname, location.search]);

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => {
      const willOpen = !prev[groupId];
      return {
        operations: false,
        network: false,
        insights: false,
        [groupId]: willOpen,
      };
    });
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  };

  useEffect(() => {
    if (!supabase) return;

    const loadAlertCount = async () => {
      if (!supabase) return;
      const { count } = await supabase
        .from("alerts")
        .select("id", { count: "exact", head: true })
        .eq("is_resolved", false);
      setUnreadAlerts(count ?? 0);
    };

    loadAlertCount();

    const channel = supabase
      .channel("alerts-realtime-badge")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "alerts" },
        () => {
          setAlertsSeen(false);
          loadAlertCount();
        }
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, []);

  const matchedNavItem =
    location.pathname === "/"
      ? COMMAND_CENTRE_ITEM
      : NAV_GROUPS.flatMap((g) => g.items).find((item) => location.pathname.startsWith(item.to));
  const currentTitle = matchedNavItem
    ? t(matchedNavItem.labelKey, ROUTE_TITLES[location.pathname] ?? matchedNavItem.label)
    : (ROUTE_TITLES[location.pathname] ?? "Operations");
  const displayName = profile?.full_name || profile?.email || "Authenticated User";
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "ZO";
  const roleLabel =
    profile?.role === "regional_coordinator"
      ? "Regional Healthcare Coordinator"
      : profile?.role === "supply_admin"
        ? "Healthcare Supply Administrator"
        : "Hospital Inventory Manager";

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white/95 backdrop-blur-xs border border-[#DCE6F0] lg:rounded-2xl shadow-[0_8px_28px_rgba(21,59,99,0.07)] overflow-hidden">
      <div className="px-4 py-3.5 border-b border-[#DCE6F0]">
        <Link
          to="/home"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 group"
          title="Go to Homepage"
        >
          <img
            src="/favicon.svg"
            alt="MediSync"
            className="w-9 h-9 rounded-xl shadow-xs ring-1 ring-[#DCE6F0] shrink-0 transition-transform duration-150 group-hover:scale-105"
          />
          <div className="min-w-0">
            <div className="text-sm font-bold tracking-tight text-[#153B63] group-hover:text-[#2878B5] transition-colors">
              MediSync
            </div>
            <div className="text-[11px] font-medium text-[#526B79] truncate">
              {t("brand.tagline", "Clinical Supply Intelligence")}
            </div>
          </div>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3.5 space-y-2.5" aria-label="Main navigation">
        <NavLink
          to={COMMAND_CENTRE_ITEM.to}
          end
          title={COMMAND_CENTRE_ITEM.description}
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `group relative flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-150 ${
              isActive
                ? "bg-[#EBF3FA] text-[#2878B5] font-semibold shadow-2xs ring-1 ring-[#C4DCF0]/80"
                : "bg-[#F4F7FB]/70 text-[#153B63] font-medium hover:bg-[#F4F7FB]"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <COMMAND_CENTRE_ITEM.icon
                className={`w-4 h-4 shrink-0 transition-colors ${
                  isActive ? "text-[#2878B5]" : "text-[#526B79] group-hover:text-[#2878B5]"
                }`}
              />
              <span className="truncate">{t("nav.commandCentre", COMMAND_CENTRE_ITEM.label)}</span>
            </>
          )}
        </NavLink>

        <div className="space-y-1 pt-1">
          {NAV_GROUPS.map((group) => {
            const isExpanded = Boolean(expandedGroups[group.id]);
            const groupLabel =
              group.id === "operations"
                ? t("nav.group.operations", group.label)
                : group.id === "network"
                  ? t("nav.group.network", group.label)
                  : t("nav.group.insights", group.label);
            return (
              <div key={group.id} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={isExpanded}
                  className="w-full flex items-center justify-between px-3 py-2 text-[10px] font-bold tracking-wider uppercase text-[#526B79] hover:text-[#153B63] hover:bg-[#F4F7FB] rounded-lg transition-colors duration-150"
                >
                  <span className="truncate">{groupLabel}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ease-out ${
                      isExpanded ? "rotate-0 text-[#2878B5]" : "-rotate-90 text-[#526B79]"
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                    isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 pointer-events-none"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="space-y-0.5 py-0.5 pl-1">
                      {group.items.map(({ to, labelKey, label, description, icon: Icon }) => (
                        <NavLink
                          key={to}
                          to={to}
                          end={to === "/"}
                          title={description}
                          tabIndex={isExpanded ? 0 : -1}
                          onClick={() => setMobileOpen(false)}
                          className={({ isActive }) =>
                            `group flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors duration-150 ${
                              isActive
                                ? "bg-[#EBF3FA] text-[#2878B5] font-semibold"
                                : "text-[#526B79] font-medium hover:bg-[#F4F7FB] hover:text-[#153B63]"
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <Icon
                                className={`w-4 h-4 shrink-0 transition-colors duration-150 ${
                                  isActive ? "text-[#2878B5]" : "text-[#526B79] group-hover:text-[#2878B5]"
                                }`}
                              />
                              <span className="truncate">{t(labelKey, label)}</span>
                            </>
                          )}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </nav>

      <div className="p-3 border-t border-[#DCE6F0] bg-[#F4F7FB]/80">
        <div className="rounded-xl border border-[#DCE6F0] bg-white p-2.5 shadow-2xs space-y-2.5">
          <div className="flex items-center gap-2.5">
            <div className="relative w-8 h-8 rounded-full bg-[#153B63] text-white text-xs font-bold flex items-center justify-center shrink-0">
              {initials}
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#2878B5] border-2 border-white" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#153B63] truncate">{displayName}</div>
              <div className="text-[10px] font-medium text-[#2878B5] truncate">{roleLabel}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#153B63] bg-[#F4F7FB] border border-[#DCE6F0] rounded-lg hover:border-[#F2CACA] hover:bg-[#FBECEC]/70 hover:text-[#B93838] transition-all duration-150 disabled:opacity-60"
          >
            <LogOut className={`w-3.5 h-3.5 ${signingOut ? "animate-spin" : ""}`} />
            {signingOut ? "Signing out..." : t("auth.signOut", "Sign Out")}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-transparent text-[#153B63] overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#153B63] focus:text-white focus:rounded-lg focus:text-xs focus:font-semibold"
      >
        Skip to main content
      </a>
      <aside className="hidden lg:block lg:fixed lg:top-3 lg:bottom-3 lg:left-3 w-60 z-40">
        {SidebarContent}
      </aside>

      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 lg:hidden flex"
        >
          <div className="w-64 h-full">{SidebarContent}</div>
          <div
            className="flex-1 bg-[#153B63]/25"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="absolute top-4 right-4 p-2 rounded-[10px] bg-white text-[#153B63] border border-[#DCE6F0]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 lg:pl-[15.75rem]">
        <div className="sticky top-0 z-30 bg-transparent backdrop-blur-sm px-3 sm:px-5 pt-3 pb-1">
          <header className="max-w-[1440px] mx-auto rounded-2xl bg-white border border-[#DCE6F0] shadow-[0_4px_16px_rgba(21,59,99,0.05)] px-4 sm:px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              className="lg:hidden p-1.5 rounded-[10px] border border-[#DCE6F0] text-[#153B63]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <div className="text-[11px] font-medium text-[#526B79] uppercase tracking-wider">
                <Link to="/home" className="hover:text-[#2878B5] transition-colors">
                  MediSync
                </Link>{" "}
                / {currentTitle}
              </div>
              <h1 className="text-lg font-bold text-[#153B63] leading-tight">{currentTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div ref={a11yContainerRef} className="relative">
              <button
                type="button"
                onClick={() => setA11yOpen((prev) => !prev)}
                aria-expanded={a11yOpen}
                aria-label={t("header.accessibility", "Language & Accessibility")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] border border-[#DCE6F0] bg-white hover:bg-[#F4F7FB] text-xs font-semibold text-[#153B63] transition-colors"
              >
                <Languages className="w-3.5 h-3.5 text-[#2878B5]" />
                <span className="hidden md:inline">
                  Accessibility · {currentLanguage.nativeName}
                </span>
              </button>

              <div
                role="dialog"
                aria-label={t("a11y.title", "Language & Accessibility")}
                aria-hidden={!a11yOpen}
                className={`absolute left-0 top-11 z-50 w-72 bg-white border border-[#DCE6F0] rounded-xl shadow-lg p-4 space-y-3 transition-all duration-200 ease-out origin-top-left ${
                  a11yOpen
                    ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
                    : "opacity-0 scale-95 -translate-y-1.5 pointer-events-none"
                }`}
              >
                <div className="flex items-center justify-between border-b border-[#DCE6F0] pb-2">
                  <span className="text-xs font-bold text-[#153B63]">{t("a11y.title", "Language & Accessibility")}</span>
                  <button
                    type="button"
                    onClick={() => setA11yOpen(false)}
                    aria-label="Close accessibility panel"
                    className="p-1 rounded-md text-[#526B79] hover:text-[#153B63]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-[#526B79]">{t("a11y.language", "Display & AI Language")}</span>
                  <CustomSelect<IndianLanguageCode>
                    value={a11y.language}
                    onChange={setLanguage}
                    options={INDIAN_LANGUAGES.map((lang) => ({
                      value: lang.code,
                      label: lang.nativeName,
                      sublabel: lang.name,
                    }))}
                    ariaLabel={t("a11y.language", "Display & AI Language")}
                    menuAlign="right"
                    icon={<Languages className="w-3.5 h-3.5 text-[#2878B5] shrink-0" />}
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-[#526B79]">{t("a11y.textSize", "Text Size")}</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["normal", "large", "xl"] as const).map((scale) => (
                      <button
                        key={scale}
                        type="button"
                        onClick={() => setFontScale(scale)}
                        className={`px-2 py-1 rounded-lg text-xs font-semibold border ${
                          a11y.fontScale === scale
                            ? "bg-[#EBF3FA] border-[#2878B5] text-[#2878B5]"
                            : "bg-white border-[#DCE6F0] text-[#526B79]"
                        }`}
                      >
                        {scale === "normal" ? "100%" : scale === "large" ? "112%" : "125%"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-1 text-xs text-[#153B63]">
                  <label className="flex items-center justify-between gap-2 cursor-pointer">
                    <span>{t("a11y.highContrast", "High Contrast Mode")}</span>
                    <input
                      type="checkbox"
                      checked={a11y.highContrast}
                      onChange={(e) => setHighContrast(e.target.checked)}
                      className="accent-[#2878B5]"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 cursor-pointer">
                    <span>{t("a11y.reducedMotion", "Reduce Motion")}</span>
                    <input
                      type="checkbox"
                      checked={a11y.reducedMotion}
                      onChange={(e) => setReducedMotion(e.target.checked)}
                      className="accent-[#2878B5]"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 cursor-pointer">
                    <span>{t("a11y.readableSpacing", "Readable Line Spacing")}</span>
                    <input
                      type="checkbox"
                      checked={a11y.readableSpacing}
                      onChange={(e) => setReadableSpacing(e.target.checked)}
                      className="accent-[#2878B5]"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={resetDefaults}
                  className="w-full py-1.5 text-[11px] font-semibold text-[#526B79] hover:text-[#153B63] border border-[#DCE6F0] rounded-lg"
                >
                  {t("a11y.reset", "Reset Defaults")}
                </button>
              </div>
            </div>

            <Link
              to="/home"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#DCE6F0] bg-white hover:bg-[#F4F7FB] text-xs font-semibold text-[#153B63] transition-colors"
            >
              <Home className="w-3.5 h-3.5 text-[#2878B5]" />
              <span className="hidden sm:inline">{t("header.goHome", "Go to Home")}</span>
            </Link>
            <NavLink
              to="/predictions"
              onClick={() => setAlertsSeen(true)}
              className="relative p-2 rounded-[10px] border border-[#DCE6F0] bg-white hover:bg-[#F4F7FB] text-[#153B63] transition-colors"
              aria-label="Active stockout and expiry alerts"
              title={unreadAlerts > 0 ? `${unreadAlerts} active alerts — click to view` : "No active alerts"}
            >
              <Bell className="w-4 h-4" />
              {unreadAlerts > 0 && !alertsSeen && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold bg-[#B93838] text-white rounded-full border-2 border-white leading-none">
                  {unreadAlerts}
                </span>
              )}
            </NavLink>
          </div>
        </header>
        </div>

        <main id="main-content" tabIndex={-1} className="flex-1 px-3 sm:px-5 pt-3 pb-8 max-w-[1440px] w-full mx-auto focus:outline-none">
          {mockMode && (
            <div
              role="status"
              className="mb-4 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#EBF3FA] border border-[#C4DCF0] text-xs text-[#153B63]"
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#2878B5] animate-pulse shrink-0" />
                <span className="font-semibold">
                  Render is starting in a few minutes · Showing mock-up preview data
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMockDataMode(false);
                  clearApiCache();
                  window.location.reload();
                }}
                className="px-3 py-1 rounded-lg bg-[#153B63] text-white text-[11px] font-semibold hover:bg-[#0B1F3A] transition-colors"
              >
                Reconnect Live Render
              </button>
            </div>
          )}
          <div key={location.pathname} className="animate-page-enter">
            <Suspense
              fallback={
                <div className="space-y-6">
                  <KpiGridSkeleton count={4} />
                  <TableSkeleton rows={5} cols={5} />
                </div>
              }
            >
              <Outlet />
            </Suspense>
          </div>
        </main>

        <footer className="border-t border-[#DCE6F0] bg-white/80 px-4 sm:px-6 py-3">
          <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#526B79]">
            <div>
              <span className="font-bold text-[#153B63]">MediSync</span> · Predict. Prevent. Redistribute.
            </div>
            <div>
              Active Role: <span className="font-semibold text-[#153B63]">{roleLabel}</span>
            </div>
          </div>
        </footer>
      </div>
      <FloatingAssistantWidget />
    </div>
  );
};
