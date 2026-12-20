import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Lock,
  Mail,
  Palette,
  Shield,
  Sparkles,
  UserRound,
  Zap,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import BrandLogo from "../../components/BrandLogo";
import HumanAvatar from "../../components/HumanAvatar";

const DEMO_PERSONAS = [
  {
    role: "brand",
    name: "Rajat Sharma",
    subtitle: "Brand Admin · Urban Style Co.",
    email: "brand@demo.com",
    avatar: "/images/about/student-dev.jpg",
    dashboard: "/brand/dashboard",
    badge: "Brand Dashboard",
    color: "from-purple-500/20 to-indigo-500/20 border-purple-500/40 text-purple-300",
    icon: Briefcase,
    description: "Manage campaigns, review creator deliverables, track coupon ROI & GMV.",
  },
  {
    role: "influencer",
    name: "Aarav Mehta",
    subtitle: "Creator · @aaravmehta (Fashion & Streetwear)",
    email: "influencer@demo.com",
    avatar: "/images/creators/aarav-mehta.jpg",
    dashboard: "/influencer/dashboard",
    badge: "Creator Dashboard",
    color: "from-emerald-500/20 to-teal-500/20 border-emerald-500/40 text-emerald-300",
    icon: Palette,
    description: "Accept campaign invites, submit content links, monitor affiliate earnings.",
  },
  {
    role: "admin",
    name: "Admin User",
    subtitle: "Platform Admin · Governance & System Oversight",
    email: "admin@demo.com",
    avatar: "/images/creators/kabir-singh.jpg",
    dashboard: "/admin/dashboard",
    badge: "Admin Master Console",
    color: "from-amber-500/20 to-rose-500/20 border-amber-500/40 text-amber-300",
    icon: Shield,
    description: "Platform health telemetry, user moderation, global campaign oversight.",
  },
];

export default function LoginPage() {
  const { login, loginAsDemo, register, forgotPassword, resetPassword, verifyEmail } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [mode, setMode] = useState(params.has("reset") ? "reset" : params.has("verify") ? "verify" : params.has("register") ? "register" : "login");
  const requestedRole = params.get("register");
  const [role, setRole] = useState(requestedRole === "creator" || requestedRole === "influencer" ? "influencer" : "brand");
  const [form, setForm] = useState({ name: "", email: "", password: "", companyName: "", handle: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const verifiedToken = useRef("");
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  useEffect(() => {
    const token = params.get("verify");
    if (!token || verifiedToken.current === token) return;
    verifiedToken.current = token;
    let active = true;
    verifyEmail(token).then(() => { if (active) { setMode("login"); setMessage("Email verified. You can now sign in."); } })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [params, verifyEmail]);

  const handleDemoQuickLogin = (targetRole) => {
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const user = loginAsDemo(targetRole);
      navigate(`/${user.role.toLowerCase()}/dashboard`, { replace: true });
    } catch (err) {
      setError(err.message || "Failed to log in with demo persona.");
    } finally {
      setBusy(false);
    }
  };

  const handleAutofill = (persona) => {
    setForm((current) => ({
      ...current,
      email: persona.email,
      password: "demoPassword123",
    }));
    setError("");
    setMessage(`Autofilled demo credentials for ${persona.name}. Click "Sign in" or "Explore" directly.`);
  };

  const submit = async (event) => {
    event.preventDefault(); setError(""); setMessage(""); setBusy(true);
    try {
      if (mode === "login") {
        const user = await login(form.email.trim(), form.password);
        navigate(`/${user.role.toLowerCase()}/dashboard`, { replace: true });
      } else if (mode === "register") {
        const payload = role === "brand"
          ? { name: form.name, email: form.email, password: form.password, companyName: form.companyName }
          : { name: form.name, email: form.email, password: form.password, handle: form.handle };
        await register(role, payload);
        setMode("login"); setMessage("Account created. Check your email for a verification link before signing in.");
      } else if (mode === "forgot") {
        await forgotPassword(form.email); setMessage("If an active verified account uses that email, a reset link will arrive shortly.");
      } else if (mode === "reset") {
        await resetPassword(params.get("reset"), form.password); setMode("login"); setMessage("Password updated. Sign in with your new password.");
      }
    } catch (err) {
      setError(err.message || "Unable to complete the request.");
    } finally {
      setBusy(false);
    }
  };

  const title = ({
    login: "Sign in to CollabFlow",
    register: "Create your account",
    forgot: "Reset your password",
    reset: "Choose a new password",
    verify: "Verifying your email…",
  })[mode];

  return (
    <div className="auth-page">
      <div className="auth-glow auth-glow-one" />
      <div className="auth-glow auth-glow-two" />
      <div className="auth-grid" />
      <div className="auth-inner">
        <Link to="/" className="auth-back-link">
          <ArrowLeft size={16} /> Back to overview
        </Link>
        <div className="flex justify-center mb-6">
          <BrandLogo size="lg" theme="dark" showBadge badgeText="AIDA" />
        </div>
        <div className="auth-card">
          <div className="auth-heading">
            <h1 className="text-xl sm:text-2xl font-bold text-white">{title}</h1>
            <p className="text-slate-400 text-xs mt-2">
              {mode === "login"
                ? "Select a demo person for 1-click access, or sign in with your email."
                : "Use your registered email. New accounts require email verification."}
            </p>
          </div>

          {/* 1-Click Demo Person Quick Login Box */}
          {mode === "login" && (
            <div className="mb-6 p-3.5 sm:p-4 rounded-2xl bg-gradient-to-b from-purple-950/40 to-slate-900/60 border border-purple-500/30 shadow-lg shadow-purple-950/20">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-purple-500/20 text-purple-300">
                    <Zap size={15} className="fill-purple-300/40" />
                  </span>
                  <div>
                    <h2 className="text-xs font-bold text-white uppercase tracking-wider">
                      Instant Demo Person Access
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      1-click access to preview all workspace dashboards
                    </p>
                  </div>
                </div>
                <span className="hidden sm:inline-block text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  Instant Access
                </span>
              </div>

              <div className="space-y-2.5">
                {DEMO_PERSONAS.map((persona) => {
                  const Icon = persona.icon;
                  return (
                    <div
                      key={persona.role}
                      className="group p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-700/60 hover:border-purple-500/50 transition-all flex items-center justify-between gap-2.5 text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <HumanAvatar
                          src={persona.avatar}
                          name={persona.name}
                          size={38}
                          rounded="10px"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <strong className="text-xs font-semibold text-white truncate">
                              {persona.name}
                            </strong>
                            <span className="text-[10px] text-slate-400">
                              {persona.email}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 truncate flex items-center gap-1.5 mt-0.5">
                            <Icon size={12} className="text-purple-400 shrink-0" />
                            <span className="truncate">{persona.subtitle}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          title={`Autofill ${persona.email}`}
                          onClick={() => handleAutofill(persona)}
                          className="px-2 py-1 text-[11px] text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors"
                        >
                          Fill
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDemoQuickLogin(persona.role)}
                          disabled={busy}
                          className="px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 rounded-lg shadow-md shadow-purple-900/20 flex items-center gap-1 transition-all active:scale-95"
                        >
                          <span>Explore</span>
                          <ArrowRight size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {mode === "login" && (
            <div className="relative flex py-2 items-center mb-4">
              <div className="flex-grow border-t border-slate-700/60" />
              <span className="flex-shrink mx-3 text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                Or sign in with email
              </span>
              <div className="flex-grow border-t border-slate-700/60" />
            </div>
          )}

          <form onSubmit={submit} className="auth-form">
            {mode === "register" && (
              <>
                <label>
                  Account type
                  <select
                    className="auth-input"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="brand">Brand</option>
                    <option value="influencer">Creator</option>
                  </select>
                </label>
                <label>
                  Full name
                  <div className="relative">
                    <UserRound size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      required
                      maxLength={120}
                      className="auth-input"
                      value={form.name}
                      onChange={set("name")}
                      placeholder="Your name"
                    />
                  </div>
                </label>
                {role === "brand" ? (
                  <label>
                    Company name
                    <input
                      required
                      maxLength={180}
                      className="auth-input"
                      value={form.companyName}
                      onChange={set("companyName")}
                      placeholder="Company name"
                    />
                  </label>
                ) : (
                  <label>
                    Creator handle (optional)
                    <input
                      maxLength={120}
                      className="auth-input"
                      value={form.handle}
                      onChange={set("handle")}
                      placeholder="@handle"
                    />
                  </label>
                )}
              </>
            )}

            {(mode === "login" || mode === "register" || mode === "forgot") && (
              <label>
                Email address
                <div className="relative">
                  <Mail size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    className="auth-input"
                    value={form.email}
                    onChange={set("email")}
                    placeholder="name@example.com (e.g. brand@demo.com)"
                  />
                </div>
              </label>
            )}

            {(mode === "login" || mode === "register" || mode === "reset") && (
              <label>
                {mode === "login" ? "Password" : "Password (5–8 letters, uppercase or lowercase)"}
                <div className="relative">
                  <Lock size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    required
                    type="password"
                    minLength={mode === "login" ? 1 : 5}
                    maxLength={mode === "login" ? undefined : 8}
                    pattern={mode === "login" ? undefined : "[A-Za-z]{5,8}"}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    className="auth-input"
                    value={form.password}
                    onChange={set("password")}
                    placeholder={mode === "login" ? "Password (or any password for demo)" : "Password"}
                  />
                </div>
              </label>
            )}

            {error && (
              <div className="auth-error" role="alert">
                <p>{error}</p>
                {error.includes("Could not reach") && (
                  <div className="mt-2 pt-2 border-t border-rose-500/30 text-[11px] text-amber-200">
                    💡 Backend server is offline. Click any of the <strong>Demo Person</strong> buttons above to explore the dashboard in demo mode!
                  </div>
                )}
              </div>
            )}

            {message && (
              <div className="text-sm text-emerald-300 p-2 rounded-lg bg-emerald-950/30 border border-emerald-500/20" role="status">
                {message}
              </div>
            )}

            {mode !== "verify" && (
              <button disabled={busy} type="submit" className="auth-submit">
                {busy
                  ? "Please wait…"
                  : mode === "login"
                  ? "Sign in"
                  : mode === "register"
                  ? "Create account"
                  : mode === "forgot"
                  ? "Send reset link"
                  : "Update password"}
              </button>
            )}
          </form>

          <div className="mt-5 text-center text-xs text-slate-400 space-y-2">
            {mode === "login" && (
              <>
                <button
                  type="button"
                  onClick={() => { setMode("forgot"); setError(""); setMessage(""); }}
                  className="block mx-auto hover:text-white transition-colors"
                >
                  Forgot password?
                </button>
                <p>
                  New to CollabFlow?{" "}
                  <button
                    type="button"
                    onClick={() => { setMode("register"); setError(""); setMessage(""); }}
                    className="text-purple-300 hover:text-white transition-colors"
                  >
                    Create an account
                  </button>
                </p>
              </>
            )}
            {(mode === "register" || mode === "forgot" || mode === "reset") && (
              <button
                type="button"
                onClick={() => { setMode("login"); setError(""); setMessage(""); }}
                className="hover:text-white transition-colors"
              >
                Back to sign in
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
