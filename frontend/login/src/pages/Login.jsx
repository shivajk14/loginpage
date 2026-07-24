import { useState, useEffect, useRef } from "react";

const TICKER_ITEMS = [
  { tag: "✓", text: 'Mira shipped "Q3 roadmap"' },
  { tag: "+", text: "Devon joined the Ops workspace" },
  { tag: "✓", text: "Launch checklist completed" },
  { tag: "→", text: 'New comment on "Pricing v2"' },
  { tag: "+", text: "Amina invited 3 teammates" },
  { tag: "✓", text: "Sprint 14 marked done" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [clock, setClock] = useState("--:--:--");
  const [tickerIndex, setTickerIndex] = useState(0);
  const fontsInjected = useRef(false);

  useEffect(() => {
    if (fontsInjected.current) return;
    fontsInjected.current = true;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap";
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString("en-US", { hour12: false }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setTickerIndex((i) => (i + 1) % TICKER_ITEMS.length), 3200);
    return () => clearInterval(id);
  }, []);

  const validateField = (name, value) => {
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (name === "email") next.email = value && !EMAIL_RE.test(value) ? "Enter a valid email address" : "";
      if (name === "password") next.password = value && value.length < 6 ? "Password must be at least 6 characters" : "";
      return next;
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    validateField(name, value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    const { email, password } = form;
    const errs = {
      email: !email || !EMAIL_RE.test(email) ? "Enter a valid email address" : "",
      password: !password || password.length < 6 ? "Password must be at least 6 characters" : "",
    };
    setFieldErrors(errs);
    if (errs.email || errs.password) return;

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Invalid email or password");

      if (data.token) localStorage.setItem("token", data.token);
      if (rememberMe) localStorage.setItem("rememberMe", form.email);

      setSuccess(true);
      setForm({ email: "", password: "" });
    } catch (err) {
      setError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const item = TICKER_ITEMS[tickerIndex];

  return (
    <div style={{ fontFamily: "var(--font-body)" }}>
      <style>{`
        :root{
          --ink:#0F1113; --panel-line:#272B33; --cream:#F4F0E8;
          --muted:#9AA0AC; --muted-2:#5B6270; --gold:#D4A857; --gold-dim:#8C7440;
          --sage:#7FA687; --coral:#E2745A;
          --font-display:'Fraunces', serif; --font-body:'Inter', -apple-system, sans-serif; --font-mono:'JetBrains Mono', monospace;
        }
        .cad-shell{ display:flex; min-height:100vh; width:100%; background:var(--cream); color:var(--ink); }
        .cad-brand{ flex:0 0 42%; background:radial-gradient(circle at 20% 15%, rgba(212,168,87,0.10), transparent 45%), var(--ink); color:var(--cream); padding:56px 48px; display:flex; flex-direction:column; justify-content:space-between; position:relative; overflow:hidden; }
        .cad-mark{ display:flex; align-items:center; gap:10px; font-family:var(--font-display); font-size:22px; font-weight:600; }
        .cad-dot{ width:8px; height:8px; border-radius:50%; background:var(--gold); box-shadow:0 0 0 4px rgba(212,168,87,0.18); }
        .cad-copy{ max-width:360px; margin-top:10px; }
        .cad-eyebrow{ font-family:var(--font-mono); font-size:11px; letter-spacing:0.14em; text-transform:uppercase; color:var(--gold); margin-bottom:18px; display:flex; align-items:center; gap:8px; }
        .cad-eyebrow::before{ content:""; width:16px; height:1px; background:var(--gold-dim); }
        .cad-headline{ font-family:var(--font-display); font-size:38px; line-height:1.15; font-weight:500; margin-bottom:16px; }
        .cad-sub{ font-size:14.5px; line-height:1.6; color:var(--muted); }
        .cad-pulse{ margin:44px 0 8px; border:1px solid var(--panel-line); border-radius:14px; background:rgba(255,255,255,0.02); padding:20px 22px 16px; }
        .cad-pulse-label{ font-family:var(--font-mono); font-size:10.5px; color:var(--muted-2); letter-spacing:0.08em; text-transform:uppercase; display:flex; justify-content:space-between; margin-bottom:10px; }
        .cad-live{ color:var(--sage); display:flex; align-items:center; gap:6px; }
        .cad-live::before{ content:""; width:6px; height:6px; border-radius:50%; background:var(--sage); animation:cadBlink 1.6s ease-in-out infinite; }
        @keyframes cadBlink{ 0%,100%{opacity:1;} 50%{opacity:0.25;} }
        .cad-pulse-line{ fill:none; stroke:var(--gold); stroke-width:1.6; stroke-linecap:round; stroke-linejoin:round; stroke-dasharray:340; stroke-dashoffset:340; animation:cadDraw 2.8s ease-in-out infinite; }
        @keyframes cadDraw{ 0%{stroke-dashoffset:340; opacity:0.3;} 45%{stroke-dashoffset:0; opacity:1;} 70%{stroke-dashoffset:0; opacity:1;} 100%{stroke-dashoffset:-340; opacity:0.3;} }
        .cad-ticker{ margin-top:16px; height:34px; overflow:hidden; position:relative; font-family:var(--font-mono); font-size:12px; color:var(--muted); border-top:1px solid var(--panel-line); padding-top:12px; }
        .cad-ticker-item{ display:flex; gap:8px; align-items:center; animation:cadFadeIn .5s ease; }
        @keyframes cadFadeIn{ from{ opacity:0; transform:translateY(6px);} to{ opacity:1; transform:translateY(0);} }
        .cad-tag{ color:var(--gold); }
        .cad-footer{ display:flex; justify-content:space-between; align-items:flex-end; font-family:var(--font-mono); font-size:11px; color:var(--muted-2); }
        .cad-form-panel{ flex:1; display:flex; align-items:center; justify-content:center; padding:48px 24px; }
        .cad-card{ width:100%; max-width:400px; }
        .cad-tabs{ position:relative; display:flex; background:rgba(15,17,19,0.05); border:1px solid rgba(15,17,19,0.09); border-radius:12px; padding:4px; margin-bottom:36px; }
        .cad-indicator{ position:absolute; top:4px; left:4px; width:calc(50% - 4px); height:calc(100% - 8px); background:var(--ink); border-radius:9px; transition:transform .32s cubic-bezier(.65,0,.35,1); }
        .cad-tab-btn{ flex:1; position:relative; z-index:1; border:none; background:none; padding:10px 0; font-family:var(--font-body); font-size:13.5px; font-weight:600; color:var(--muted-2); cursor:pointer; border-radius:9px; transition:color .3s ease; }
        .cad-tab-btn.active{ color:var(--cream); }
        .cad-form-head{ margin-bottom:28px; }
        .cad-form-head h1{ font-family:var(--font-display); font-size:28px; font-weight:500; margin-bottom:6px; }
        .cad-form-head p{ font-size:13.5px; color:var(--muted-2); margin:0; }
        .cad-field{ margin-bottom:18px; }
        .cad-field label{ display:block; font-size:12px; font-weight:600; color:var(--ink); margin-bottom:7px; }
        .cad-input-wrap{ position:relative; }
        .cad-input{ width:100%; padding:13px 14px; font-family:var(--font-body); font-size:14.5px; background:#fff; border:1.5px solid rgba(15,17,19,0.14); border-radius:10px; color:var(--ink); outline:none; transition:border-color .2s ease, box-shadow .2s ease; box-sizing:border-box; }
        .cad-input::placeholder{ color:#B7BAC1; }
        .cad-input:focus{ border-color:var(--ink); box-shadow:0 0 0 3px rgba(15,17,19,0.06); }
        .cad-input.error{ border-color:var(--coral); }
        .cad-field-error{ font-size:11.5px; color:var(--coral); margin-top:6px; }
        .cad-eye-btn{ position:absolute; right:12px; top:50%; transform:translateY(-50%); background:none; border:none; cursor:pointer; color:var(--muted-2); padding:4px; display:flex; }
        .cad-eye-btn:hover{ color:var(--ink); }
        .cad-row-between{ display:flex; align-items:center; justify-content:space-between; margin-bottom:22px; }
        .cad-checkbox-row{ display:flex; align-items:flex-start; gap:9px; }
        .cad-checkbox{ appearance:none; -webkit-appearance:none; width:17px; height:17px; margin-top:1px; border:1.5px solid rgba(15,17,19,0.25); border-radius:5px; cursor:pointer; position:relative; flex-shrink:0; transition:background .2s ease, border-color .2s ease; }
        .cad-checkbox:checked{ background:var(--ink); border-color:var(--ink); }
        .cad-checkbox:checked::after{ content:""; position:absolute; left:5px; top:1px; width:4px; height:8px; border:solid white; border-width:0 2px 2px 0; transform:rotate(45deg); }
        .cad-checkbox-row label{ font-size:12.5px; color:var(--muted-2); line-height:1.5; cursor:pointer; }
        .cad-link{ font-size:12.5px; color:var(--ink); font-weight:600; text-decoration:none; border-bottom:1px solid rgba(15,17,19,0.3); }
        .cad-btn-primary{ width:100%; padding:14px; background:var(--ink); color:var(--cream); border:none; border-radius:10px; font-family:var(--font-body); font-size:14.5px; font-weight:600; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:10px; transition:transform .15s ease, background .2s ease; }
        .cad-btn-primary:hover:not(:disabled){ background:#000; }
        .cad-btn-primary:active:not(:disabled){ transform:scale(0.98); }
        .cad-btn-primary:disabled{ opacity:0.45; cursor:not-allowed; }
        .cad-spinner{ width:15px; height:15px; border:2px solid rgba(244,240,232,0.35); border-top-color:var(--cream); border-radius:50%; animation:cadSpin .7s linear infinite; }
        @keyframes cadSpin{ to{ transform:rotate(360deg); } }
        .cad-divider{ display:flex; align-items:center; gap:12px; margin:24px 0; font-size:11.5px; color:var(--muted-2); font-family:var(--font-mono); }
        .cad-divider::before, .cad-divider::after{ content:""; flex:1; height:1px; background:rgba(15,17,19,0.12); }
        .cad-btn-secondary{ width:100%; padding:12.5px; background:#fff; border:1.5px solid rgba(15,17,19,0.14); border-radius:10px; font-family:var(--font-body); font-size:13.5px; font-weight:600; color:var(--ink); cursor:pointer; display:flex; align-items:center; justify-content:center; gap:10px; transition:border-color .2s ease, background .2s ease; }
        .cad-btn-secondary:hover{ border-color:var(--ink); background:rgba(15,17,19,0.02); }
        .cad-banner{ display:flex; align-items:flex-start; gap:10px; padding:12px 14px; border-radius:10px; font-size:12.5px; margin-bottom:18px; animation:cadFadeIn .3s ease; }
        .cad-banner.err{ background:rgba(226,116,90,0.1); color:#B8492F; border:1px solid rgba(226,116,90,0.25); }
        .cad-banner.ok{ background:rgba(127,166,135,0.12); color:#3F6B49; border:1px solid rgba(127,166,135,0.3); }
        .cad-foot-switch{ text-align:center; margin-top:26px; font-size:13px; color:var(--muted-2); }
        @media (max-width: 860px){
          .cad-shell{ flex-direction:column; }
          .cad-brand{ flex:none; padding:36px 28px; }
          .cad-headline{ font-size:28px; }
          .cad-ticker, .cad-pulse{ display:none; }
          .cad-form-panel{ padding:36px 20px; }
        }
      `}</style>

      <div className="cad-shell">
        <aside className="cad-brand">
          <div>
            <div className="cad-mark"><span className="cad-dot"></span>Cadence</div>
            <div className="cad-copy">
              <div className="cad-eyebrow">Team workspace</div>
              <h1 className="cad-headline">Work, kept in rhythm.</h1>
              <p className="cad-sub">One place for your team's projects, updates, and decisions — synced the moment they happen.</p>
            </div>

            <div className="cad-pulse">
              <div className="cad-pulse-label">
                <span>Activity</span>
                <span className="cad-live">Live</span>
              </div>
              <svg viewBox="0 0 300 56" preserveAspectRatio="none" style={{ width: "100%", height: 56, display: "block" }}>
                <path className="cad-pulse-line" d="M0,28 L60,28 L75,10 L90,46 L105,18 L120,28 L180,28 L195,14 L210,42 L225,28 L300,28" />
              </svg>
              <div className="cad-ticker">
                <div className="cad-ticker-item" key={tickerIndex}>
                  <span className="cad-tag">{item.tag}</span>
                  <span>{item.text}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="cad-footer">
            <span>© Cadence, Inc.</span>
            <span>{clock}</span>
          </div>
        </aside>

        <main className="cad-form-panel">
          <div className="cad-card">
            <div className="cad-tabs">
              <div className="cad-indicator"></div>
              <button type="button" className="cad-tab-btn active">Sign in</button>
              <button type="button" className="cad-tab-btn" onClick={() => { window.location.href = "/register"; }}>Create account</button>
            </div>

            <div className="cad-form-head">
              <h1>Welcome back</h1>
              <p>Sign in to pick up where you left off.</p>
            </div>

            {error && <div className="cad-banner err">{error}</div>}
            {success && <div className="cad-banner ok">Signed in. Taking you to your workspace…</div>}

            <form onSubmit={handleSubmit} noValidate>
              <div className="cad-field">
                <label>Email address</label>
                <input
                  className={`cad-input ${fieldErrors.email ? "error" : ""}`}
                  type="email"
                  name="email"
                  placeholder="you@company.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
                {fieldErrors.email && <div className="cad-field-error">{fieldErrors.email}</div>}
              </div>

              <div className="cad-field">
                <label>Password</label>
                <div className="cad-input-wrap">
                  <input
                    className={`cad-input ${fieldErrors.password ? "error" : ""}`}
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    style={{ paddingRight: 44 }}
                  />
                  <button type="button" className="cad-eye-btn" onClick={() => setShowPassword((s) => !s)} aria-label="Toggle password visibility">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                </div>
                {fieldErrors.password && <div className="cad-field-error">{fieldErrors.password}</div>}
              </div>

              <div className="cad-row-between">
                <div className="cad-checkbox-row">
                  <input
                    className="cad-checkbox"
                    type="checkbox"
                    id="rememberMe"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <label htmlFor="rememberMe">Remember this device</label>
                </div>
                <a href="#" className="cad-link">Forgot password?</a>
              </div>

              <button type="submit" className="cad-btn-primary" disabled={loading}>
                {loading ? (<><span className="cad-spinner"></span>Signing in…</>) : "Sign in"}
              </button>
            </form>

            <div className="cad-divider">or continue with</div>
            <button type="button" className="cad-btn-secondary">
              <svg width="17" height="17" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Google
            </button>

            <p className="cad-foot-switch">
              Don't have an account? <a href="/register" className="cad-link">Sign up free</a>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}