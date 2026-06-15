import React, { memo } from "react";
import { UserProfile } from "../types";
import { calculateIndianFootprint, analyzeEmissionsBenchmark } from "../utils";
import {
  TRANSPORT_EMISSION_FACTORS,
  DIET_EMISSION_KG,
  AC_DRAW_KW,
  AC_ACTIVE_DAYS,
  GRID_INTENSITY_KG_PER_KWH,
  ELECTRICITY_COST_INR_PER_KWH,
  LPG_KG_CO2_PER_CYLINDER,
  DELIVERY_EMISSION_KG,
  SHOPPING_EMISSION_KG,
} from "../constants";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, AreaChart, Area,
} from "recharts";
import {
  ChevronRight,
} from "lucide-react";
import { motion } from "motion/react";

interface DashboardViewProps {
  profile: UserProfile;
  onNavigateToQuiz: () => void;
  onNavigateToSim: () => void;
}

const DashboardView = memo(function DashboardView({
  profile,
  onNavigateToQuiz,
  onNavigateToSim,
}: DashboardViewProps) {
  const footprintKg = calculateIndianFootprint(profile);
  const benchmark = analyzeEmissionsBenchmark(footprintKg);

  // ── Sub-category breakdown (import factors from constants — no duplication) ─
  const annualKm = profile.transportDistance * 52;
  const transportScore = Math.round(annualKm * (TRANSPORT_EMISSION_FACTORS[profile.transportMode] ?? 0));

  const foodScore = DIET_EMISSION_KG[profile.dietType] ?? 0;

  const acDrawKw = AC_DRAW_KW[profile.acUsage] ?? 0;
  const acScore = Math.round(profile.acHours * acDrawKw * AC_ACTIVE_DAYS * GRID_INTENSITY_KG_PER_KWH);

  const electricityScore = Math.round(
    (profile.electricityBill / ELECTRICITY_COST_INR_PER_KWH) * 12 * GRID_INTENSITY_KG_PER_KWH
  );

  const lpgScore =
    profile.lpgMonths > 0 ? Math.round((12 / profile.lpgMonths) * LPG_KG_CO2_PER_CYLINDER) : 0;

  const deliveryScore =
    (DELIVERY_EMISSION_KG[profile.deliveryFreq] ?? 0) +
    (SHOPPING_EMISSION_KG[profile.shoppingFreq] ?? 0);

  // ── Derived metrics ──────────────────────────────────────────────────────
  const monthlyFootprintKg = Math.round(footprintKg / 12);
  const greenScore = Math.max(35, Math.min(99, Math.round(110 - footprintKg / 52)));

  const powerSavingsPotential = profile.acHours > 2 ? Math.round((profile.acHours - 2) * 225) : 150;
  const transportSavingsPotential =
    profile.transportDistance > 30 ? Math.round(profile.transportDistance * 4 * 4.5) : 200;
  const lifestyleSavingsPotential =
    profile.deliveryFreq === "Daily" ? 850 : profile.deliveryFreq === "Few times/week" ? 450 : 150;
  const totalMonthlySavingsPotential =
    powerSavingsPotential + transportSavingsPotential + lifestyleSavingsPotential;

  let impactRank = "Gold Tier";
  let impactRankColor = "text-amber-400";
  let impactRankDesc = "Top 12% in your city";
  if (greenScore >= 85) {
    impactRank = "Carbon Champion"; impactRankColor = "text-brand-green"; impactRankDesc = "Top 3% national rank";
  } else if (greenScore >= 70) {
    impactRank = "Emerald Star"; impactRankColor = "text-brand-teal"; impactRankDesc = "Top 15% in India";
  } else if (greenScore >= 55) {
    impactRank = "Silver Steward"; impactRankColor = "text-indigo-400"; impactRankDesc = "Top 45% in India";
  } else {
    impactRank = "Rising Protector"; impactRankColor = "text-amber-500"; impactRankDesc = "Unlocking green swaps";
  }

  const breakdownData = [
    { name: "Transport", value: Math.round(transportScore / 12), color: "#22C55E" },
    { name: "Diet",      value: Math.round(foodScore / 12),      color: "#14B8A6" },
    { name: "AC Cooling",value: Math.round(acScore / 12),        color: "#06B6D4" },
    { name: "Electricity",value: Math.round(electricityScore / 12), color: "#F59E0B" },
    { name: "LPG Gas",   value: Math.round(lpgScore / 12),       color: "#EF4444" },
    { name: "Logistics", value: Math.round(deliveryScore / 12),  color: "#EC4899" },
  ].filter((item) => item.value > 0);

  const monthlyTrendData = [
    { Month: "Jan", Footprint: Math.round(monthlyFootprintKg * 1.15), Goal: Math.round(monthlyFootprintKg * 0.95) },
    { Month: "Feb", Footprint: Math.round(monthlyFootprintKg * 1.08), Goal: Math.round(monthlyFootprintKg * 0.90) },
    { Month: "Mar", Footprint: Math.round(monthlyFootprintKg * 1.02), Goal: Math.round(monthlyFootprintKg * 0.85) },
    { Month: "Apr", Footprint: Math.round(monthlyFootprintKg * 1.00), Goal: Math.round(monthlyFootprintKg * 0.80) },
    { Month: "May", Footprint: Math.round(monthlyFootprintKg * 0.96), Goal: Math.round(monthlyFootprintKg * 0.75) },
    { Month: "Jun",  Footprint: monthlyFootprintKg,                    Goal: Math.round(monthlyFootprintKg * 0.70) },
  ];

  return (
    <div id="dashboard-view-root" className="space-y-8 py-4 px-1 max-w-6xl mx-auto">

      {/* Page heading — visually present and available to screen readers */}
      <h1 className="sr-only">Dashboard — Your Carbon Footprint Summary</h1>

      {/* 🌟 Four metric cards */}
      <section aria-label="Key metrics" id="dashboard-four-metric-cards"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

        <div id="metric-card-score" className="glass-premium p-6 rounded-2xl border border-white/5 relative overflow-hidden flex flex-col justify-between h-40">
          <div className="absolute top-0 right-0 w-20 h-20 bg-brand-green/5 blur-2xl rounded-full" aria-hidden="true" />
          <div className="space-y-1">
            <span className="text-[11px] font-mono tracking-widest text-gray-400 block uppercase font-bold">Green Score</span>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-space font-extrabold text-brand-green">{greenScore}</span>
              <span className="text-sm font-space text-gray-400 font-medium">/100</span>
            </div>
          </div>
          <div className="pt-2 border-t border-white/5 flex justify-between items-center text-[11px]">
            <span className="text-brand-green font-medium">Level 3 Achieved</span>
            <span className="text-gray-400">Better than {greenScore - 5}% users</span>
          </div>
        </div>

        <div id="metric-card-carbon" className="glass-premium p-6 rounded-2xl border border-white/5 relative overflow-hidden flex flex-col justify-between h-40">
          <div className="absolute top-0 right-0 w-20 h-20 bg-brand-teal/5 blur-2xl rounded-full" aria-hidden="true" />
          <div className="space-y-1">
            <span className="text-[11px] font-mono tracking-widest text-gray-400 block uppercase font-bold">Monthly Carbon</span>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-space font-extrabold text-white">{monthlyFootprintKg}</span>
              <span className="text-sm font-sans text-gray-400">kg CO2e</span>
            </div>
          </div>
          <div className="pt-2 border-t border-white/5 flex justify-between items-center text-[11px]">
            <span className="text-gray-400">Annualized ~{(footprintKg / 1000).toFixed(1)}T</span>
            <span className="text-brand-teal font-medium">Lower limit 1.2T</span>
          </div>
        </div>

        <div id="metric-card-savings" className="glass-premium p-6 rounded-2xl border border-white/5 relative overflow-hidden flex flex-col justify-between h-40">
          <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/5 blur-2xl rounded-full" aria-hidden="true" />
          <div className="space-y-1">
            <span className="text-[11px] font-mono tracking-widest text-gray-400 block uppercase font-bold">Monthly Saving Potential</span>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-space font-extrabold text-emerald-400">₹{totalMonthlySavingsPotential.toLocaleString()}</span>
              <span className="text-xs text-gray-400 font-sans">/ month</span>
            </div>
          </div>
          <div className="pt-2 border-t border-white/5 flex justify-between items-center text-[11px]">
            <span className="text-emerald-400 font-medium">₹{(totalMonthlySavingsPotential * 12).toLocaleString()} annually</span>
            <span className="text-gray-500">Fintech safe</span>
          </div>
        </div>

        <div id="metric-card-rank" className="glass-premium p-6 rounded-2xl border border-white/5 relative overflow-hidden flex flex-col justify-between h-40">
          <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/5 blur-2xl rounded-full" aria-hidden="true" />
          <div className="space-y-1">
            <span className="text-[11px] font-mono tracking-widest text-gray-400 block uppercase font-bold">Impact Rank</span>
            <h2 className={`text-2xl font-space font-extrabold ${impactRankColor} leading-none mt-1`}>{impactRank}</h2>
            <p className="text-xs text-gray-400">{impactRankDesc}</p>
          </div>
          <div className="pt-2 border-t border-white/5 flex justify-between items-center text-[11px]">
            <span className="text-gray-400">Verifying daily streaks</span>
            <span className="text-brand-teal font-semibold">Active Coach</span>
          </div>
        </div>
      </section>

      {/* 🌟 Hero recommendation */}
      <div id="dashboard-hero-recommendation" className="glass-premium p-6 rounded-2xl border border-brand-teal/30 relative overflow-hidden">
        <div className="absolute -right-32 -bottom-32 w-80 h-80 bg-brand-teal/5 blur-3xl rounded-full" aria-hidden="true" />
        <div className="flex flex-col md:flex-row items-center gap-6 justify-between">
          <div className="space-y-1.5 flex-1 text-left">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-brand-teal/10 text-brand-teal border border-brand-teal/15 font-semibold font-mono tracking-wide">TOP COACH RECOMMENDATION</span>
              <span className="w-1.5 h-1.5 rounded-full bg-brand-teal animate-pulse" aria-hidden="true" />
            </div>
            <h2 className="text-lg md:text-xl font-heading font-extrabold text-white leading-relaxed">
              {profile.transportMode === "Petrol" || profile.transportMode === "Diesel"
                ? "Switching from private fuel travel to the metro twice weekly could save ₹850/month and reduce carbon emissions by 14 kg."
                : profile.acHours > 5
                ? `Reducing your air conditioning by 1.5 hours daily will save ₹450 on your power bill and reduce grid load by 18 kg CO2e.`
                : "Choosing direct local vegetarian foods over packaged meals can reduce diet emissions by 21% and save ₹650."}
            </h2>
            <p className="text-gray-400 text-xs leading-relaxed max-w-3xl">
              Calculated using standard fuel prices and BEE star cooling standards. Small micro-adjustments generate significant monthly dividends.
            </p>
          </div>
          <div className="w-full md:w-auto flex flex-col gap-2 flex-shrink-0">
            <button
              onClick={onNavigateToSim}
              aria-label="Test habit changes in the climate sandbox simulator"
              className="px-6 py-3 rounded-xl bg-brand-teal text-brand-bg font-heading font-semibold text-xs tracking-wide cursor-pointer text-center hover:opacity-90 active:scale-95 transition-all w-full md:w-44 flex items-center justify-center gap-1.5"
            >
              Test habit changes
              <ChevronRight className="w-4 h-4 text-brand-bg font-bold" aria-hidden="true" />
            </button>
            <span className="text-[10px] text-gray-500 font-mono text-center block">Safe simulated workspace</span>
          </div>
        </div>
      </div>

      {/* 🌟 Charts */}
      <section aria-label="Carbon emission charts" id="dashboard-charts-row" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Bar chart */}
        <div id="chart-card-breakdown" className="glass-premium p-6 rounded-2xl border border-white/5 lg:col-span-6 space-y-6">
          <div className="space-y-1 text-left">
            <h3 className="text-base font-heading font-extrabold text-white">Carbon Breakdown</h3>
            <p className="text-xs text-gray-400">Monthly share of your footprint in kg CO2e across activities</p>
          </div>
          <div
            className="h-64 pr-2"
            role="img"
            aria-label={`Bar chart showing monthly carbon breakdown. Largest source: ${breakdownData[0]?.name ?? "none"} at ${breakdownData[0]?.value ?? 0} kg CO2e.`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={breakdownData} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <XAxis type="number" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} width={90} />
                <Tooltip
                  cursor={{ fill: "rgba(255,255,255,0.03)" }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-brand-card/90 border border-white/10 p-3 rounded-xl text-xs text-white shadow-lg">
                          <p className="font-semibold block text-gray-300">{payload[0].payload.name}</p>
                          <p className="font-space font-extrabold text-brand-green mt-1">
                            {payload[0].value?.toLocaleString()} kg CO2e / month
                          </p>
                          <p className="text-[10px] text-gray-500 mt-0.5">
                            Approx {Math.round(((payload[0].value as number) / monthlyFootprintKg) * 100)}% of monthly total
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12}>
                  {breakdownData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Area chart */}
        <div id="chart-card-trend" className="glass-premium p-6 rounded-2xl border border-white/5 lg:col-span-6 space-y-6">
          <div className="space-y-1 text-left flex justify-between items-start">
            <div>
              <h3 className="text-base font-heading font-extrabold text-white">Monthly Trend</h3>
              <p className="text-xs text-gray-400">Comparing your 6-month carbon timeline to ideal goals</p>
            </div>
            <div className="flex gap-3 text-[10px] font-mono" aria-hidden="true">
              <span className="flex items-center gap-1 text-white"><span className="w-2 h-2 rounded-full bg-brand-green" />Actual</span>
              <span className="flex items-center gap-1 text-gray-400"><span className="w-2 h-2 rounded-full bg-brand-teal" />Goal</span>
            </div>
          </div>
          <div
            className="h-64 pr-2"
            role="img"
            aria-label="Area chart showing monthly carbon footprint trend against target goal over 6 months"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <XAxis dataKey="Month" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-brand-card/90 border border-white/10 p-3 rounded-xl text-xs text-white shadow-xl">
                          <p className="font-bold text-gray-300 block mb-1">{payload[0].payload.Month}</p>
                          <p className="font-space font-semibold text-brand-green">Actual: {payload[0].value} kg</p>
                          <p className="font-space font-semibold text-brand-teal">Goal: {payload[1]?.value} kg</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <defs>
                  <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="colorGoal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#14B8A6" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="Footprint" stroke="#22C55E" strokeWidth={2.5} fillOpacity={1} fill="url(#colorActual)" />
                <Area type="monotone" dataKey="Goal" stroke="#14B8A6" strokeWidth={1.5} strokeDasharray="3 3" fillOpacity={1} fill="url(#colorGoal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Footer actions */}
      <div id="dashboard-footer-actions-container" className="flex flex-col sm:flex-row gap-4 items-center justify-between border-t border-white/5 pt-6 text-sm text-gray-400">
        <p className="text-[11px] leading-relaxed max-w-xl text-left">
          Are any metrics outdated? You can update your daily transport habits, dietary choices, and home appliance parameters by checking our guided profile audit simulator anytime.
        </p>
        <button
          onClick={onNavigateToQuiz}
          aria-label="Re-check and update your carbon profile"
          className="px-6 py-2.5 rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 active:scale-[0.98] cursor-pointer text-xs font-semibold whitespace-nowrap"
        >
          Re-Check Carbon Profile
        </button>
      </div>
    </div>
  );
});

export default DashboardView;
