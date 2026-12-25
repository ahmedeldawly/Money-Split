import React, { useState, useMemo } from "react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
} from "recharts";
import {
  Fuel, Wrench, Home, PiggyBank, Plus, Search,
  LayoutDashboard, CalendarDays, Wallet, FileBarChart, Settings, LogOut,
} from "lucide-react";

// ---------- Mock Data ----------
const categories = [
  { id: "fuel", name: "بنزين", percentage: 30, color: "#F59E0B", icon: Fuel },
  { id: "maintenance", name: "صيانة", percentage: 20, color: "#F472B6", icon: Wrench },
  { id: "rent", name: "إيجار", percentage: 40, color: "#A78BFA", icon: Home },
  { id: "savings", name: "احتياطي", percentage: 10, color: "#34D399", icon: PiggyBank },
];

const todayIncome = 1250;
const monthIncome = 24500;
const monthTarget = 30000;

const wallets = [
  { id: "fuel", balance: 2850 },
  { id: "maintenance", balance: 1400 },
  { id: "rent", balance: 5200, target: 6000 },
  { id: "savings", balance: 1850 },
];

const recentActivity = [
  { id: 1, type: "income", label: "دخل يومي", amount: 1250, when: "اليوم" },
  { id: 2, type: "alloc", label: "بنزين", amount: 375, when: "اليوم" },
  { id: 3, type: "alloc", label: "إيجار", amount: 500, when: "اليوم" },
  { id: 4, type: "expense", label: "صيانة — تغيير زيت", amount: -450, when: "أمس" },
];

const donutData = categories.map((c) => ({ name: c.name, value: c.percentage, color: c.color }));

const nav = [
  { icon: LayoutDashboard, label: "الرئيسية" },
  { icon: Wallet, label: "المحافظ" },
  { icon: FileBarChart, label: "التقارير" },
  { icon: CalendarDays, label: "التقويم" },
  { icon: Settings, label: "الإعدادات" },
];

function formatEGP(n) {
  return new Intl.NumberFormat("ar-EG").format(n) + " ج.م";
}

export default function MoneySplitDashboard() {
  const [activeNav, setActiveNav] = useState("الرئيسية");
  const [quickIncome, setQuickIncome] = useState("");

  const preview = useMemo(() => {
    const v = parseFloat(quickIncome);
    if (!v || v <= 0) return null;
    return categories.map((c) => ({
      ...c,
      amount: Math.round(((v * c.percentage) / 100) * 100) / 100,
    }));
  }, [quickIncome]);

  const progressPct = Math.min(100, Math.round((monthIncome / monthTarget) * 100));

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full text-slate-100"
      style={{
        background:
          "radial-gradient(1200px 600px at 80% -10%, rgba(99,102,241,0.18), transparent), radial-gradient(1000px 500px at -10% 110%, rgba(52,211,153,0.10), transparent), #0B1120",
        fontFamily: "'Segoe UI', Tahoma, Arial, sans-serif",
      }}
    >
      <div className="flex">
        {/* ===== Sidebar (Desktop) ===== */}
        <aside className="hidden md:flex md:flex-col md:w-64 shrink-0 border-s border-white/5 min-h-screen p-5">
          <div className="flex items-center gap-2 mb-8 px-1">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-400 flex items-center justify-center font-bold text-slate-900">
              M
            </div>
            <span className="text-lg font-semibold tracking-tight">Money Split</span>
          </div>

          <nav className="flex-1 space-y-1">
            {nav.map(({ icon: Icon, label }) => (
              <button
                key={label}
                onClick={() => setActiveNav(label)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                  activeNav === label
                    ? "bg-white/10 text-white"
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                }`}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 px-2 py-3 border-t border-white/5 mt-4">
            <div className="h-9 w-9 rounded-full bg-slate-700 flex items-center justify-center text-sm font-medium">
              أ
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium">أحمد</div>
              <div className="text-xs text-slate-500">حساب مجاني</div>
            </div>
            <LogOut size={16} className="text-slate-500" />
          </div>
        </aside>

        {/* ===== Main ===== */}
        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 pb-24 md:pb-10 max-w-6xl mx-auto w-full">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold">صباح الخير، أحمد 👋</h1>
              <p className="text-slate-400 text-sm mt-1">إليك ملخص حساباتك اليوم</p>
            </div>
            <button className="hidden sm:flex items-center gap-2 text-slate-400 text-sm bg-white/5 px-3 py-2 rounded-xl border border-white/5">
              <Search size={15} />
              بحث سريع
              <span className="text-xs text-slate-500 border border-white/10 rounded px-1.5 py-0.5 ms-2">Ctrl K</span>
            </button>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
            <SummaryCard label="دخل اليوم" value={formatEGP(todayIncome)} accent="from-indigo-500/20 to-transparent" />
            <SummaryCard label="دخل الشهر" value={formatEGP(monthIncome)} accent="from-emerald-500/20 to-transparent" />
            <SummaryCard label="المصروف الفعلي" value={formatEGP(450)} accent="from-pink-500/20 to-transparent" />
            <SummaryCard label="الرصيد المتاح" value={formatEGP(11300)} accent="from-purple-500/20 to-transparent" />
          </div>

          <div className="grid lg:grid-cols-5 gap-4 mb-6">
            {/* Quick add */}
            <div className="lg:col-span-2 rounded-2xl bg-white/[0.04] border border-white/5 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-medium text-slate-200">إضافة دخل سريع</h2>
                <Plus size={18} className="text-indigo-400" />
              </div>
              <input
                type="number"
                value={quickIncome}
                onChange={(e) => setQuickIncome(e.target.value)}
                placeholder="دخل اليوم"
                className="w-full bg-slate-900/60 border border-white/10 rounded-xl px-4 py-3 text-lg outline-none focus:border-indigo-400/60 transition-colors placeholder:text-slate-600"
              />

              {preview && (
                <div className="mt-4 space-y-2">
                  {preview.map((c) => (
                    <div key={c.id} className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-slate-300">
                        <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                        {c.name} ({c.percentage}%)
                      </span>
                      <span className="font-medium">{formatEGP(c.amount)}</span>
                    </div>
                  ))}
                </div>
              )}

              <button
                disabled={!preview}
                className="w-full mt-5 py-2.5 rounded-xl bg-gradient-to-l from-indigo-500 to-emerald-400 text-slate-900 font-medium disabled:opacity-30 disabled:cursor-not-allowed transition-opacity"
              >
                حفظ اليومية
              </button>
            </div>

            {/* Donut chart */}
            <div className="lg:col-span-3 rounded-2xl bg-white/[0.04] border border-white/5 p-5">
              <h2 className="font-medium text-slate-200 mb-2">توزيع الدخل</h2>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div style={{ width: 160, height: 160 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData}
                        dataKey="value"
                        innerRadius={48}
                        outerRadius={72}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {donutData.map((d, i) => (
                          <Cell key={i} fill={d.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ background: "#111827", border: "none", borderRadius: 10, fontSize: 12 }}
                        formatter={(v) => `${v}%`}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex-1 w-full grid grid-cols-2 gap-3">
                  {categories.map((c) => (
                    <div key={c.id} className="flex items-center gap-2 text-sm">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
                      <span className="text-slate-300">{c.name}</span>
                      <span className="text-slate-500 ms-auto">{c.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Wallets */}
          <h2 className="font-medium text-slate-200 mb-3 px-1">المحافظ</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
            {categories.map((c) => {
              const w = wallets.find((x) => x.id === c.id);
              const Icon = c.icon;
              return (
                <div key={c.id} className="rounded-2xl bg-white/[0.04] border border-white/5 p-4">
                  <div
                    className="h-9 w-9 rounded-xl flex items-center justify-center mb-3"
                    style={{ background: `${c.color}22`, color: c.color }}
                  >
                    <Icon size={18} />
                  </div>
                  <div className="text-slate-400 text-xs mb-1">{c.name}</div>
                  <div className="font-semibold">{formatEGP(w.balance)}</div>
                  {w.target && (
                    <div className="mt-2">
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${Math.min(100, (w.balance / w.target) * 100)}%`, background: c.color }}
                        />
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">
                        {formatEGP(w.balance)} / {formatEGP(w.target)}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-5 gap-4">
            {/* Monthly progress */}
            <div className="lg:col-span-2 rounded-2xl bg-white/[0.04] border border-white/5 p-5">
              <h2 className="font-medium text-slate-200 mb-3">هدف الشهر</h2>
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-2xl font-semibold">{progressPct}%</span>
                <span className="text-sm text-slate-500">{formatEGP(monthIncome)} / {formatEGP(monthTarget)}</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-indigo-500 to-emerald-400"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Recent activity */}
            <div className="lg:col-span-3 rounded-2xl bg-white/[0.04] border border-white/5 p-5">
              <h2 className="font-medium text-slate-200 mb-3">النشاط الأخير</h2>
              <div className="space-y-3">
                {recentActivity.map((a) => (
                  <div key={a.id} className="flex items-center justify-between text-sm">
                    <div>
                      <div className="text-slate-200">{a.label}</div>
                      <div className="text-xs text-slate-500">{a.when}</div>
                    </div>
                    <span className={a.amount > 0 ? "text-emerald-400" : "text-slate-300"}>
                      {a.amount > 0 ? "+" : ""}
                      {formatEGP(Math.abs(a.amount))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* ===== Bottom Nav (Mobile) ===== */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-slate-950/90 backdrop-blur border-t border-white/10 px-2 py-2">
        <div className="flex items-center justify-between relative">
          {nav.slice(0, 2).map(({ icon: Icon, label }) => (
            <NavButton key={label} icon={Icon} label={label} active={activeNav === label} onClick={() => setActiveNav(label)} />
          ))}
          <button className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-emerald-400 flex items-center justify-center text-slate-900 -mt-6 shadow-lg shadow-indigo-500/30">
            <Plus size={22} />
          </button>
          {nav.slice(2, 4).map(({ icon: Icon, label }) => (
            <NavButton key={label} icon={Icon} label={label} active={activeNav === label} onClick={() => setActiveNav(label)} />
          ))}
        </div>
      </nav>
    </div>
  );
}

function SummaryCard({ label, value, accent }) {
  return (
    <div className={`rounded-2xl border border-white/5 p-4 bg-gradient-to-br ${accent} bg-white/[0.04]`}>
      <div className="text-slate-400 text-xs mb-1">{label}</div>
      <div className="text-lg sm:text-xl font-semibold">{value}</div>
    </div>
  );
}

function NavButton({ icon: Icon, label, active, onClick }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center gap-1 px-3 py-1 text-[11px] ${active ? "text-indigo-400" : "text-slate-500"}`}>
      <Icon size={20} />
      {label}
    </button>
  );
}
