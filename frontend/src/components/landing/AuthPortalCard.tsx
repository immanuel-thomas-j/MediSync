import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

const DEMO_PERSONAS = [
  {
    id: "coordinator",
    roleLabel: "Regional Healthcare Coordinator",
    shortLabel: "Coordinator",
    scope: "Network oversight, approvals & redistribution",
    email: "coordinator@medipulse.demo",
    pass: "MediPulseDemo!2026",
    icon: Globe,
  },
  {
    id: "manager",
    roleLabel: "Hospital Inventory Manager",
    shortLabel: "Facility Manager",
    scope: "Facility-scoped batches & stock adjustments",
    email: "manager@medipulse.demo",
    pass: "MediPulseDemo!2026",
    icon: Building2,
  },
  {
    id: "admin",
    roleLabel: "Healthcare Supply Administrator",
    shortLabel: "Supply Admin",
    scope: "Master catalog, facilities & governance",
    email: "admin@medipulse.demo",
    pass: "MediPulseDemo!2026",
    icon: ShieldCheck,
  },
];

export const AuthPortalCard: React.FC = () => {
  const { session, signIn, signUp, isConfigured } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("auth") === "signup" ? "signup" : "signin";
  });
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get("persona");
    return DEMO_PERSONAS.some((item) => item.id === p) && p ? p : "coordinator";
  });
  const initialPersona =
    DEMO_PERSONAS.find((p) => p.id === selectedPersonaId) ?? DEMO_PERSONAS[0];
  const [email, setEmail] = useState(initialPersona.email);
  const [password, setPassword] = useState(initialPersona.pass);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set("auth", mode);
    if (mode === "signin") {
      params.set("persona", selectedPersonaId);
    } else {
      params.delete("persona");
    }
    const next = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
    window.history.replaceState(null, "", next);
  }, [mode, selectedPersonaId]);
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("facility_manager");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedPersona =
    DEMO_PERSONAS.find((p) => p.id === selectedPersonaId) ?? DEMO_PERSONAS[0];

  const handleSelectPersona = (persona: (typeof DEMO_PERSONAS)[number]) => {
    setSelectedPersonaId(persona.id);
    setEmail(persona.email);
    setPassword(persona.pass);
    setMode("signin");
    setError(null);
  };

  const handleOneClickEnter = async (persona: (typeof DEMO_PERSONAS)[number]) => {
    handleSelectPersona(persona);
    setSubmitting(true);
    try {
      await signIn(persona.email, persona.pass);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo login failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      if (mode === "signin") {
        await signIn(email, password);
        navigate("/");
      } else {
        await signUp(email, password, fullName, role);
        setInfo("Account created. Check your email or sign in.");
        setMode("signin");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-[#DCE6F0] rounded-2xl overflow-hidden shadow-[0_6px_20px_rgba(11,31,58,0.06)]">
      {/* Compact SaaS Header with Segmented Sign In / Register Switch */}
      <div className="px-5 pt-5 pb-4 border-b border-[#DCE6F0] flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC]">
        <div>
          <h2 className="text-sm font-bold text-[#0B1F3A]">
            {mode === "signin" ? "Access MediSync Console" : "Create Operator Account"}
          </h2>
          <p className="text-[11px] text-[#526B79] mt-0.5">
            Hackathon Judge Quick Access
          </p>
        </div>

        <div className="inline-flex p-0.5 rounded-lg bg-[#EBF3FA] border border-[#C4DCF0]">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
            className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-colors ${
              mode === "signin"
                ? "bg-[#153B63] text-white"
                : "text-[#153B63] hover:text-[#0B1F3A]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-colors ${
              mode === "signup"
                ? "bg-[#153B63] text-white"
                : "text-[#153B63] hover:text-[#0B1F3A]"
            }`}
          >
            Register
          </button>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {!isConfigured && (
          <div className="p-3 rounded-xl bg-[#FDF3E3] border border-[#F2DFBE] text-xs text-[#153B63] space-y-1">
            <div className="font-semibold flex items-center gap-1.5 text-[#9E6B1E]">
              <AlertCircle className="w-4 h-4" />
              Configuration Required
            </div>
            <p className="text-[#526B79]">
              Set <code className="font-mono bg-white px-1 rounded">VITE_SUPABASE_URL</code> and{" "}
              <code className="font-mono bg-white px-1 rounded">VITE_SUPABASE_ANON_KEY</code> in{" "}
              <code className="font-mono bg-white px-1 rounded">frontend/.env</code>.
            </p>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-[#FBECEC] border border-[#F2CACA] text-xs text-[#B93838]">
            {error}
          </div>
        )}
        {info && (
          <div className="p-3 rounded-xl bg-[#EBF3FA] border border-[#C4DCF0] text-xs text-[#2878B5]">
            {info}
          </div>
        )}

        {/* Compact 3-Column Role Selector (No stacked tall rows) */}
        {mode === "signin" && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F4F7FB] border border-[#DCE6F0]">
              {DEMO_PERSONAS.map((persona) => {
                const Icon = persona.icon;
                const isSelected = selectedPersonaId === persona.id;
                return (
                  <button
                    key={persona.id}
                    type="button"
                    onClick={() => handleSelectPersona(persona)}
                    className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                      isSelected
                        ? "bg-[#153B63] text-white shadow-2xs"
                        : "text-[#475569] hover:text-[#0B1F3A] hover:bg-white"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{persona.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#EBF3FA] border border-[#C4DCF0]">
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-[#153B63] truncate">
                  {selectedPersona.roleLabel}
                </div>
                <div className="text-[10px] text-[#475569] truncate">{selectedPersona.scope}</div>
              </div>
              {session ? (
                <Link
                  to="/"
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#2878B5] text-white text-[11px] font-semibold hover:bg-[#153B63] transition-colors"
                >
                  Open App
                  <ArrowRight className="w-3 h-3" />
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={submitting || !isConfigured}
                  onClick={() => handleOneClickEnter(selectedPersona)}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#2878B5] text-white text-[11px] font-semibold hover:bg-[#153B63] transition-colors disabled:opacity-50"
                >
                  {submitting ? "Entering..." : "Instant Enter"}
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "signup" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#153B63] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Dr. Ananya Rao"
                  className="w-full px-3.5 py-2 text-sm border border-[#DCE6F0] rounded-[10px] focus:border-[#2878B5] focus:ring-2 focus:ring-[#2878B5]/15 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#153B63] mb-1">
                  Operational Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-[#DCE6F0] rounded-[10px] bg-white focus:border-[#2878B5] focus:ring-2 focus:ring-[#2878B5]/15 focus:outline-none"
                >
                  <option value="facility_manager">Hospital Inventory Manager</option>
                  <option value="regional_coordinator">Regional Healthcare Coordinator</option>
                  <option value="supply_admin">Healthcare Supply Administrator</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#153B63] mb-1">Work Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#526B79] absolute left-3.5 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="coordinator@medisync.demo"
                className="w-full pl-10 pr-3.5 py-2 text-sm border border-[#DCE6F0] rounded-[10px] focus:border-[#2878B5] focus:ring-2 focus:ring-[#2878B5]/15 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#153B63] mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#526B79] absolute left-3.5 top-2.5" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2 text-sm border border-[#DCE6F0] rounded-[10px] focus:border-[#2878B5] focus:ring-2 focus:ring-[#2878B5]/15 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-2.5 text-[#526B79] hover:text-[#153B63]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !isConfigured}
            className="w-full py-2.5 px-5 bg-[#153B63] text-white text-xs font-semibold rounded-[10px] hover:bg-[#0B1F3A] transition-colors disabled:opacity-50"
          >
            {submitting
              ? "Signing in..."
              : mode === "signin"
                ? `Sign In as ${selectedPersona.shortLabel}`
                : "Create Clinical Account"}
          </button>
        </form>
      </div>
    </div>
  );
};
