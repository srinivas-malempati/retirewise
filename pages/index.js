import { useState, useCallback, useEffect } from "react";

// ─── Design Tokens ────────────────────────────────────────────────────────────
const C = {
  bg:        "#F7F6F2",
  surface:   "#FFFFFF",
  stone:     "#F0EDE7",
  border:    "#E2DDD6",
  borderMid: "#C8C1B8",
  sage:      "#3D6B4F",
  sageMid:   "#5A8A6A",
  sageLight: "#EAF2EC",
  gold:      "#B8842A",
  goldLight: "#FBF4E8",
  slate:     "#1C2B3A",
  slateM:    "#3D4F5F",
  muted:     "#7A8A96",
  red:       "#C0392B",
  redLight:  "#FDECEA",
  white:     "#FFFFFF",
};

const T = {
  display: "'Georgia', 'Times New Roman', serif",
  body:    "'Inter', 'Segoe UI', system-ui, sans-serif",
};

const fmt = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const EXPENSE_CATEGORIES = [
  { key: "housing",    label: "Housing",         icon: "🏠", sub: "Rent or mortgage",           default: 2000 },
  { key: "food",       label: "Food",             icon: "🛒", sub: "Groceries & dining",          default: 800  },
  { key: "healthcare", label: "Healthcare",       icon: "🏥", sub: "Insurance & medical",         default: 600  },
  { key: "transport",  label: "Transport",        icon: "🚗", sub: "Car, fuel, transit",           default: 400  },
  { key: "utilities",  label: "Utilities",        icon: "⚡", sub: "Bills, phone, internet",      default: 300  },
  { key: "leisure",    label: "Travel & Leisure", icon: "✈️", sub: "Trips, hobbies, dining out",  default: 500  },
  { key: "misc",       label: "Miscellaneous",    icon: "🎯", sub: "Everything else",              default: 400  },
];

// ─── Timeline Arc SVG ─────────────────────────────────────────────────────────
function TimelineArc({ yearsToRetire, retirementYears, pct }) {
  const w = 560, h = 110, retX = w * 0.58, endX = w - 24, arcY = 72, midY = 20;
  const path1 = `M 24 ${arcY} Q ${retX * 0.5} ${midY} ${retX} ${arcY}`;
  const path2 = `M ${retX} ${arcY} Q ${(retX + endX) / 2} ${arcY + 18} ${endX} ${arcY + 10}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: "auto", display: "block" }}>
      <path d={path1} fill="none" stroke={C.border} strokeWidth="3" strokeLinecap="round" />
      <path d={path2} fill="none" stroke={C.border} strokeWidth="2" strokeLinecap="round" strokeDasharray="5 4" />
      <path d={path1} fill="none" stroke={C.sage} strokeWidth="3.5" strokeLinecap="round"
        style={{ strokeDasharray: 680, strokeDashoffset: 680 - (680 * Math.min(pct / 100, 1)), transition: "stroke-dashoffset 1.2s ease" }} />
      <circle cx={retX} cy={arcY} r={7} fill={C.surface} stroke={C.sage} strokeWidth="2.5" />
      <circle cx={retX} cy={arcY} r={3.5} fill={C.sage} />
      <circle cx={endX} cy={arcY + 10} r={5} fill={C.surface} stroke={C.borderMid} strokeWidth="2" />
      <circle cx={24}   cy={arcY} r={5} fill={C.sage} />
      <text x={24}   y={arcY + 20} fontFamily={T.body} fontSize="10" fill={C.muted} textAnchor="middle">Now</text>
      <text x={retX} y={arcY + 22} fontFamily={T.body} fontSize="10" fill={C.sage}  textAnchor="middle">Retire</text>
      <text x={endX} y={arcY + 22} fontFamily={T.body} fontSize="10" fill={C.muted} textAnchor="middle">Age 85</text>
      <text x={24}   y={arcY - 14} fontFamily={T.body} fontSize="9"  fill={C.muted} textAnchor="middle">Today</text>
      <text x={retX} y={arcY - 14} fontFamily={T.body} fontSize="9"  fill={C.sage}  textAnchor="middle" fontWeight="600">+{yearsToRetire} yrs</text>
      <text x={endX} y={arcY - 14} fontFamily={T.body} fontSize="9"  fill={C.muted} textAnchor="middle">+{yearsToRetire + retirementYears} yrs</text>
    </svg>
  );
}

// ─── Field + NumInput ─────────────────────────────────────────────────────────
function Field({ label, hint, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <label style={{ fontFamily: T.body, fontSize: 12, fontWeight: 600, color: C.muted, letterSpacing: "0.04em", textTransform: "uppercase" }}>
        {label}
      </label>
      {children}
      {hint && <span style={{ fontFamily: T.body, fontSize: 11, color: C.muted }}>{hint}</span>}
    </div>
  );
}

function NumInput({ value, onChange, prefix = "$", suffix, min = 0, max = 9999999, step = 1 }) {
  const [localVal, setLocalVal] = useState(String(value));

  useEffect(() => { setLocalVal(String(value)); }, [value]);

  const handleChange = (e) => {
    setLocalVal(e.target.value);
    const n = parseFloat(e.target.value);
    if (!isNaN(n)) onChange(n);
  };

  const handleBlur = (e) => {
    e.target.style.borderColor = C.border;
    const n = parseFloat(localVal);
    if (isNaN(n) || localVal.trim() === "") {
      setLocalVal(String(min)); onChange(min);
    } else {
      const clamped = Math.min(max, Math.max(min, n));
      setLocalVal(String(clamped)); onChange(clamped);
    }
  };

  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
      {prefix && <span style={{ position: "absolute", left: 12, fontFamily: T.body, fontSize: 14, color: C.muted, pointerEvents: "none" }}>{prefix}</span>}
      <input
        type="number" value={localVal} min={min} max={max} step={step}
        onChange={handleChange}
        style={{
          width: "100%", boxSizing: "border-box",
          padding: `10px 12px 10px ${prefix ? "26px" : "12px"}`,
          paddingRight: suffix ? 36 : 12,
          fontFamily: T.body, fontSize: 15, color: C.slate,
          background: C.stone, border: `1.5px solid ${C.border}`,
          borderRadius: 8, outline: "none", transition: "border-color 0.15s",
        }}
        onFocus={e => e.target.style.borderColor = C.sage}
        onBlur={handleBlur}
      />
      {suffix && <span style={{ position: "absolute", right: 12, fontFamily: T.body, fontSize: 14, color: C.muted, pointerEvents: "none" }}>{suffix}</span>}
    </div>
  );
}

// ─── Step Indicator ───────────────────────────────────────────────────────────
function Steps({ current }) {
  const steps = ["Profile", "Expenses", "Your Plan"];
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 32 }}>
      {steps.map((s, i) => {
        const n = i + 1, done = current > n, active = current === n;
        return (
          <div key={s} style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <div style={{
                width: 32, height: 32, borderRadius: "50%",
                border: `2px solid ${done || active ? C.sage : C.border}`,
                background: done ? C.sage : active ? C.white : C.stone,
                display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.3s",
              }}>
                {done
                  ? <span style={{ color: C.white, fontSize: 14 }}>✓</span>
                  : <span style={{ fontFamily: T.body, fontSize: 13, fontWeight: 700, color: active ? C.sage : C.muted }}>{n}</span>}
              </div>
              <span style={{ fontFamily: T.body, fontSize: 11, fontWeight: active ? 600 : 400, color: active ? C.sage : C.muted }}>{s}</span>
            </div>
            {i < steps.length - 1 && (
              <div style={{ width: 48, height: 1.5, background: done ? C.sage : C.border, margin: "0 8px", marginBottom: 22, transition: "background 0.3s" }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function RetireWise() {
  const [step, setStep]       = useState(1);
  const [result, setResult]   = useState(null);
  const [aiAdvice, setAiAdvice] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [arcPct, setArcPct]   = useState(0);

  const [form, setForm] = useState({
    currentAge: 41, retirementAge: 60, lifeExpectancy: 85,
    currentSavings: 50000, monthlyIncome: 8000, monthlySavings: 2000,
    expectedReturn: 7, inflationRate: 3, residency: "citizen",
    expenses: EXPENSE_CATEGORIES.reduce((a, c) => ({ ...a, [c.key]: c.default }), {}),
  });

  const set    = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setExp = (k, v) => setForm(f => ({ ...f, expenses: { ...f.expenses, [k]: v } }));

  const yearsToRetire   = Math.max(1, form.retirementAge - form.currentAge);
  const retirementYears = Math.max(1, form.lifeExpectancy - form.retirementAge);
  const savingsRate     = Math.round((form.monthlySavings / Math.max(1, form.monthlyIncome)) * 100);
  const totalMonthlyExp = Object.values(form.expenses).reduce((a, b) => a + Number(b), 0);

  const calculate = useCallback(() => {
    const r = form.expectedReturn / 100 / 12;
    const n = yearsToRetire * 12;
    const fvSavings = form.currentSavings * Math.pow(1 + r, n);
    const fvContrib  = r > 0 ? form.monthlySavings * ((Math.pow(1 + r, n) - 1) / r) : form.monthlySavings * n;
    const corpus = fvSavings + fvContrib;
    const inflatedExpenses = totalMonthlyExp * Math.pow(1 + form.inflationRate / 100, yearsToRetire);
    const requiredCorpus   = inflatedExpenses * 12 * (retirementYears + 3);
    const ssEstimate       = form.residency === "citizen" ? Math.min(form.monthlyIncome * 0.28, 2700) : 0;
    const monthlyFromCorpus = corpus / (retirementYears * 12);
    const surplus          = monthlyFromCorpus + ssEstimate - inflatedExpenses;
    const pct              = Math.min(130, Math.round((corpus / requiredCorpus) * 100));
    const extraNeeded      = Math.max(0, (requiredCorpus - corpus) / (yearsToRetire * 12));
    const withdrawalRate   = (inflatedExpenses * 12) / corpus * 100;
    return { corpus, requiredCorpus, inflatedExpenses, ssEstimate, monthlyFromCorpus, surplus, pct, extraNeeded, withdrawalRate, onTrack: corpus >= requiredCorpus * 0.85 };
  }, [form, yearsToRetire, retirementYears, totalMonthlyExp]);

  const handleCalculate = () => {
    const res = calculate();
    setResult(res); setStep(3);
    setTimeout(() => setArcPct(res.pct), 200);
  };

  // ── Groq API call via our secure serverless route ─────────────────────────
  const getAdvice = async (res) => {
    setAiLoading(true); setAiAdvice("");
    const ctx = `Age ${form.currentAge}, retiring at ${form.retirementAge} in USA. Current savings $${form.currentSavings}, monthly savings $${form.monthlySavings} of $${form.monthlyIncome} income. Projected corpus: ${fmt(res.corpus)}. Required: ${fmt(res.requiredCorpus)}. Monthly retirement budget (inflation-adjusted): ${fmt(res.inflatedExpenses)}. On track: ${res.onTrack}. Residency: ${form.residency}.`;
    try {
      const resp = await fetch("/api/advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context: ctx }),
      });
      const data = await resp.json();
      setAiAdvice(data.advice || "Unable to generate advice.");
    } catch {
      setAiAdvice("Unable to load advice right now. Your numbers above tell the full story.");
    }
    setAiLoading(false);
  };

  // ── Shared styles ─────────────────────────────────────────────────────────
  const card = { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: "24px", marginBottom: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.05)" };
  const sectionHead = { fontFamily: T.body, fontSize: 13, fontWeight: 700, color: C.slateM, letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: 18, marginTop: 0, display: "flex", alignItems: "center", gap: 8 };
  const primaryBtn  = { width: "100%", padding: "14px 0", fontFamily: T.body, fontSize: 15, fontWeight: 600, background: C.sage, color: C.white, border: "none", borderRadius: 10, cursor: "pointer", letterSpacing: "0.02em", transition: "background 0.2s", boxShadow: "0 2px 8px rgba(61,107,79,0.25)" };
  const backBtn     = { padding: "8px 16px", marginBottom: 20, fontFamily: T.body, fontSize: 13, color: C.muted, background: "transparent", border: `1px solid ${C.border}`, borderRadius: 8, cursor: "pointer" };
  const grid2       = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: T.body }}>

      {/* Header */}
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 0 rgba(0,0,0,0.04)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: `linear-gradient(135deg, ${C.sage} 0%, #2d5240 100%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, boxShadow: "0 2px 6px rgba(61,107,79,0.3)" }}>🌅</div>
          <div>
            <div style={{ fontFamily: T.display, fontSize: 18, fontWeight: 700, color: C.slate, letterSpacing: "-0.02em" }}>RetireWise</div>
            <div style={{ fontFamily: T.body, fontSize: 11, color: C.muted, marginTop: -1 }}>Retirement Planner</div>
          </div>
        </div>
        <div style={{ fontFamily: T.body, fontSize: 12, color: C.sage, fontWeight: 600, background: C.sageLight, padding: "5px 12px", borderRadius: 20, border: `1px solid #c3dbc9` }}>
          Built for NRIs in America
        </div>
      </div>

      {/* Body */}
      <div style={{ maxWidth: 640, margin: "0 auto", padding: "32px 16px 60px" }}>
        <Steps current={step} />

        {/* ── STEP 1 ── */}
        {step === 1 && <>
          <div style={card}>
            <p style={sectionHead}><span>👤</span> About You</p>
            <div style={grid2}>
              <Field label="Current Age"><NumInput value={form.currentAge} onChange={v => set("currentAge", v)} prefix="" min={18} max={69} /></Field>
              <Field label="Retirement Age"><NumInput value={form.retirementAge} onChange={v => set("retirementAge", v)} prefix="" min={form.currentAge + 1} max={80} /></Field>
            </div>
            <div style={grid2}>
              <Field label="Life Expectancy"><NumInput value={form.lifeExpectancy} onChange={v => set("lifeExpectancy", v)} prefix="" min={form.retirementAge + 1} max={100} /></Field>
              <Field label="Residency">
                <select value={form.residency} onChange={e => set("residency", e.target.value)}
                  style={{ width: "100%", padding: "10px 12px", fontFamily: T.body, fontSize: 15, color: C.slate, background: C.stone, border: `1.5px solid ${C.border}`, borderRadius: 8, outline: "none" }}>
                  <option value="citizen">US Citizen / Green Card</option>
                  <option value="h1b">H1B / Work Visa</option>
                  <option value="nri">Split USA + India</option>
                </select>
              </Field>
            </div>
            <div style={{ background: C.sageLight, border: `1px solid #c3dbc9`, borderRadius: 10, padding: "14px 16px", marginTop: 4 }}>
              <span style={{ fontSize: 12, color: C.sage, fontWeight: 600, display: "block", marginBottom: 10 }}>Your retirement timeline</span>
              <div style={{ display: "flex" }}>
                <div style={{ flex: yearsToRetire, background: C.sage, height: 6, borderRadius: "4px 0 0 4px", opacity: 0.8 }} />
                <div style={{ flex: retirementYears, background: C.gold, height: 6, borderRadius: "0 4px 4px 0", opacity: 0.6 }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 12 }}>
                <span style={{ color: C.sage, fontWeight: 600 }}>{yearsToRetire} years building</span>
                <span style={{ color: C.gold, fontWeight: 600 }}>{retirementYears} years living</span>
              </div>
            </div>
          </div>

          <div style={card}>
            <p style={sectionHead}><span>💰</span> Your Finances Today</p>
            <div style={grid2}>
              <Field label="Current Savings / 401k" hint="All investments combined"><NumInput value={form.currentSavings} onChange={v => set("currentSavings", v)} /></Field>
              <Field label="Monthly Take-Home" hint="After tax income"><NumInput value={form.monthlyIncome} onChange={v => set("monthlyIncome", v)} /></Field>
            </div>
            <div style={grid2}>
              <Field label="Monthly Investments" hint="401k + IRA + savings"><NumInput value={form.monthlySavings} onChange={v => set("monthlySavings", v)} /></Field>
              <Field label="Expected Annual Return" hint="7% is historical avg"><NumInput value={form.expectedReturn} onChange={v => set("expectedReturn", v)} prefix="" suffix="%" min={1} max={15} step={0.5} /></Field>
            </div>
            <div style={{ ...grid2, marginBottom: 0 }}>
              <Field label="Inflation Rate" hint="US avg ~3%"><NumInput value={form.inflationRate} onChange={v => set("inflationRate", v)} prefix="" suffix="%" min={1} max={10} step={0.5} /></Field>
            </div>
            <div style={{ marginTop: 14, padding: "12px 14px", background: savingsRate >= 20 ? C.sageLight : C.goldLight, borderRadius: 8, border: `1px solid ${savingsRate >= 20 ? "#c3dbc9" : "#e5d4a8"}` }}>
              <span style={{ fontSize: 13, color: savingsRate >= 20 ? C.sage : C.gold, fontWeight: 600 }}>{savingsRate >= 20 ? "✓" : "↑"} Saving {savingsRate}% of income</span>
              <span style={{ fontSize: 13, color: C.slateM }}> — {savingsRate >= 20 ? "excellent habit" : "aim for 20%+ for a secure retirement"}</span>
            </div>
          </div>
          <button style={primaryBtn} onClick={() => setStep(2)} onMouseOver={e => e.target.style.background = C.sageMid} onMouseOut={e => e.target.style.background = C.sage}>Continue to Expenses →</button>
        </>}

        {/* ── STEP 2 ── */}
        {step === 2 && <>
          <button style={backBtn} onClick={() => setStep(1)}>← Back</button>
          <div style={card}>
            <p style={sectionHead}><span>🏡</span> Monthly Expenses (Today's Dollars)</p>
            <p style={{ fontFamily: T.body, fontSize: 13, color: C.muted, marginTop: -10, marginBottom: 20, lineHeight: 1.6 }}>
              Enter your current spending. We'll adjust for {form.inflationRate}% annual inflation to estimate your retirement budget.
            </p>
            {EXPENSE_CATEGORIES.map((cat, i) => (
              <div key={cat.key} style={{ display: "flex", alignItems: "center", gap: 14, paddingBottom: 14, marginBottom: i < EXPENSE_CATEGORIES.length - 1 ? 14 : 0, borderBottom: i < EXPENSE_CATEGORIES.length - 1 ? `1px solid ${C.border}` : "none" }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: C.stone, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{cat.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: T.body, fontSize: 14, fontWeight: 600, color: C.slate, marginBottom: 2 }}>{cat.label}</div>
                  <div style={{ fontFamily: T.body, fontSize: 12, color: C.muted }}>{cat.sub}</div>
                </div>
                <div style={{ width: 130 }}>
                  <NumInput value={form.expenses[cat.key]} onChange={v => setExp(cat.key, v)} />
                </div>
              </div>
            ))}
            <div style={{ marginTop: 16, paddingTop: 16, borderTop: `2px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: T.body, fontSize: 14, color: C.slateM, fontWeight: 600 }}>Total per month</span>
              <span style={{ fontFamily: T.display, fontSize: 22, fontWeight: 700, color: C.slate }}>{fmt(totalMonthlyExp)}</span>
            </div>
          </div>
          <button style={primaryBtn} onClick={handleCalculate} onMouseOver={e => e.target.style.background = C.sageMid} onMouseOut={e => e.target.style.background = C.sage}>Calculate My Retirement Plan →</button>
        </>}

        {/* ── STEP 3 — RESULTS ── */}
        {step === 3 && result && <>
          <button style={backBtn} onClick={() => setStep(2)}>← Recalculate</button>

          {/* Status card */}
          <div style={{ ...card, borderColor: result.onTrack ? "#b8d9c2" : "#e8b4b0", background: result.onTrack ? "#f2faf5" : "#fdf4f3" }}>
            <div style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 20 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, flexShrink: 0, background: result.onTrack ? C.sageLight : C.redLight, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
                {result.onTrack ? "🎯" : "⚠️"}
              </div>
              <div>
                <div style={{ fontFamily: T.display, fontSize: 19, fontWeight: 700, color: result.onTrack ? C.sage : C.red, letterSpacing: "-0.02em" }}>
                  {result.onTrack ? "You're on track for retirement" : "A gap exists in your plan"}
                </div>
                <div style={{ fontFamily: T.body, fontSize: 13, color: C.slateM, marginTop: 3 }}>
                  {result.onTrack ? `Your projected corpus covers ${result.pct}% of your retirement needs` : `Save an additional ${fmt(result.extraNeeded)}/month to close the gap`}
                </div>
              </div>
            </div>
            <TimelineArc yearsToRetire={yearsToRetire} retirementYears={retirementYears} pct={arcPct} />
            <div style={{ marginTop: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontFamily: T.body, fontSize: 12, color: C.muted }}>Projected corpus vs required</span>
                <span style={{ fontFamily: T.body, fontSize: 12, fontWeight: 700, color: result.onTrack ? C.sage : C.red }}>{result.pct}%</span>
              </div>
              <div style={{ background: C.border, borderRadius: 99, height: 8, overflow: "hidden" }}>
                <div style={{ height: "100%", borderRadius: 99, width: `${Math.min(100, result.pct)}%`, background: result.onTrack ? `linear-gradient(90deg, ${C.sage}, #5A8A6A)` : `linear-gradient(90deg, ${C.red}, #e06050)`, transition: "width 1s ease" }} />
              </div>
            </div>
          </div>

          {/* Key metrics */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
            {[
              { label: "Corpus at Retirement",       value: fmt(result.corpus),           color: C.sage,  big: true },
              { label: "Required Corpus",             value: fmt(result.requiredCorpus),   color: C.gold,  big: true },
              { label: "Monthly Budget (Inflation-adj.)", value: fmt(result.inflatedExpenses), color: C.slate },
              { label: "Monthly from Corpus",         value: fmt(result.monthlyFromCorpus), color: C.slate },
              ...(result.ssEstimate > 0 ? [{ label: "Est. Social Security", value: `${fmt(result.ssEstimate)}/mo`, color: C.slateM }] : []),
              { label: "Monthly Surplus / Deficit",   value: `${result.surplus >= 0 ? "+" : ""}${fmt(result.surplus)}`, color: result.surplus >= 0 ? C.sage : C.red },
            ].map((m) => (
              <div key={m.label} style={{ ...card, marginBottom: 0, padding: "16px 18px" }}>
                <div style={{ fontFamily: T.body, fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>{m.label}</div>
                <div style={{ fontFamily: T.display, fontSize: m.big ? 20 : 18, fontWeight: 700, color: m.color, letterSpacing: "-0.03em" }}>{m.value}</div>
              </div>
            ))}
          </div>

          {/* Benchmarks */}
          <div style={card}>
            <p style={sectionHead}><span>📊</span> Key Benchmarks</p>
            {[
              { label: "Savings rate",         value: `${savingsRate}%`,                        ok: savingsRate >= 20,             tip: savingsRate >= 20 ? "Excellent" : "Aim for 20%+" },
              { label: "Safe withdrawal rate", value: `${result.withdrawalRate.toFixed(1)}%/yr`, ok: result.withdrawalRate <= 4,    tip: result.withdrawalRate <= 4 ? "Sustainable" : "Above 4% is risky" },
              { label: "Retirement duration",  value: `${retirementYears} years`,                ok: true,                          tip: "Well-planned horizon" },
              { label: "Years to build",        value: `${yearsToRetire} years`,                 ok: yearsToRetire >= 15,           tip: yearsToRetire >= 15 ? "Strong runway" : "Time is tight — act now" },
            ].map((b, i, arr) => (
              <div key={b.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "11px 0", borderBottom: i < arr.length - 1 ? `1px solid ${C.border}` : "none" }}>
                <div>
                  <div style={{ fontFamily: T.body, fontSize: 14, color: C.slate, fontWeight: 500 }}>{b.label}</div>
                  <div style={{ fontFamily: T.body, fontSize: 12, color: b.ok ? C.sage : C.gold }}>{b.tip}</div>
                </div>
                <span style={{ fontFamily: T.display, fontSize: 16, fontWeight: 700, color: b.ok ? C.sage : C.gold }}>{b.value}</span>
              </div>
            ))}
          </div>

          {/* AI Advice */}
          <div style={card}>
            <p style={sectionHead}><span>✨</span> Personalized Advice</p>
            {!aiAdvice && !aiLoading && (
              <button style={{ ...primaryBtn, fontSize: 14 }} onClick={() => getAdvice(result)} onMouseOver={e => e.target.style.background = C.sageMid} onMouseOut={e => e.target.style.background = C.sage}>
                Get My Personalized Plan from AI
              </button>
            )}
            {aiLoading && (
              <div style={{ textAlign: "center", padding: "24px 0" }}>
                <div style={{ fontSize: 28, marginBottom: 10 }}>✨</div>
                <div style={{ fontFamily: T.body, fontSize: 14, color: C.muted }}>Crafting your personalized plan…</div>
              </div>
            )}
            {aiAdvice && (
              <div style={{ fontFamily: T.body, fontSize: 14, color: C.slateM, lineHeight: 1.75 }}>
                {aiAdvice.split("\n\n").filter(Boolean).map((p, i) => (
                  <p key={i} style={{ marginTop: 0, marginBottom: 12 }}>{p}</p>
                ))}
              </div>
            )}
          </div>

          <p style={{ textAlign: "center", fontFamily: T.body, fontSize: 11, color: C.muted, marginTop: 8 }}>
            RetireWise provides projections for planning purposes. Consult a certified financial advisor for personalized guidance.
          </p>
        </>}
      </div>
    </div>
  );
}
