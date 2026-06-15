import React, { useState, useEffect } from "react";
import { UserProfile, SimulatorState } from "../types";
import { calculateWhatIfSavings } from "../utils";
import { 
  DollarSign, Trees, Zap, RefreshCw, Leaf, ArrowRight,
  Sparkles, Check, Flame, Star, ShieldAlert, Navigation
} from "lucide-react";
import { motion } from "motion/react";

interface SimulatorViewProps {
  profile: UserProfile;
  onNavigateToDashboard?: () => void;
}

export default function SimulatorView({ profile }: SimulatorViewProps) {
  // Initialize slider values
  const [simulator, setSimulator] = useState<SimulatorState>({
    publicTransportRatio: 40, // 40% trips replaced
    dietVegRatio: 30, // 30% meals swapped
    acHoursReduction: 2, // 2 hr AC cut back
    solarCapacity: 0 // 0 kW solar starting
  });

  const [metrics, setMetrics] = useState({
    carbonSavedKg: 0,
    moneySavedInr: 0,
    equivalentTrees: 0,
    newFootprintKg: 0
  });

  // Calculate savings on changes
  useEffect(() => {
    const res = calculateWhatIfSavings(profile, simulator);
    setMetrics(res);
  }, [simulator, profile]);

  const currentFootprint = metrics.newFootprintKg + metrics.carbonSavedKg;

  return (
    <div id="simulator-view-root" className="space-y-8 py-4 px-1 max-w-6xl mx-auto text-left">
      
      {/* 🔮 Header Section */}
      <div id="sim-header" className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-brand-card/35 border border-white/5 p-6 rounded-2xl">
        <div className="space-y-1">
          <span className="text-[11px] font-mono tracking-widest text-brand-teal uppercase font-bold">Personal Planning Sandbox</span>
          <h2 className="text-2xl font-heading font-extrabold text-white">What If You Changed Your Habits?</h2>
          <p className="text-xs text-gray-400">Tweak your micro daily routines below and preview accurate carbon offsets & rupee savings immediately.</p>
        </div>
        <div className="flex gap-2 text-xs font-mono">
          <span className="px-3 py-1 bg-brand-green/15 text-brand-green border border-brand-green/20 rounded-full font-semibold">Fintech Calibrated</span>
          <span className="px-3 py-1 bg-brand-teal/15 text-brand-teal border border-brand-teal/20 rounded-full font-semibold">Active Simulation</span>
        </div>
      </div>

      {/* 🔮 MAIN GRID LAYOUT */}
      <div id="sim-body-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Premium sliders and switch blocks */}
        <div id="sim-left-sliders" className="lg:col-span-7 space-y-6">
          <div className="glass-premium p-6 md:p-8 rounded-3xl border border-white/10 space-y-8 shadow-xl">
            
            <span className="text-xs font-mono tracking-widest text-brand-teal uppercase font-bold block border-b border-white/5 pb-2">Swapping Options</span>

            {/* Slider 1: Transportation */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="font-heading font-bold text-white flex items-center gap-1.5">
                  <Navigation className="w-4 h-4 text-brand-green" />
                  Transportation Swap
                </span>
                <span className="font-space font-extrabold text-xs text-brand-green bg-brand-green/10 py-1 px-2.5 rounded-lg border border-brand-green/15 text-right">
                  {simulator.publicTransportRatio}% Metro & Bus
                </span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                Substitute scooter or petrol motor vehicle run segments with your metro lines or local transit schedules.
              </p>
              <input
                type="range"
                min="0"
                max="100"
                step="10"
                value={simulator.publicTransportRatio}
                onChange={(e) => setSimulator({ ...simulator, publicTransportRatio: parseInt(e.target.value) })}
                aria-label="Transportation swap slider: 0 to 100% of trips to public transit"
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-green"
              />
              <div className="flex justify-between text-[10px] text-gray-500 font-medium">
                <span>Personal Vehicle Only</span>
                <span>50% Shared commute</span>
                <span>Daily Transit Champ</span>
              </div>
            </div>

            {/* Slider 2: Food & Diet */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="font-heading font-bold text-white flex items-center gap-1.5">
                  <Leaf className="w-4 h-4 text-emerald-400" />
                  Nourishment Swap
                </span>
                <span className="font-space font-extrabold text-xs text-brand-green bg-brand-green/10 py-1 px-2.5 rounded-lg border border-brand-green/15 text-right">
                  {simulator.dietVegRatio}% Millet / Vegetarian meals
                </span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                Repurpose dairy-heavy, packaged, or mutton meals into organic dryland whole millets (Bajra, Ragi, Jowar).
              </p>
              <input
                type="range"
                min="0"
                max="100"
                step="10"
                value={simulator.dietVegRatio}
                onChange={(e) => setSimulator({ ...simulator, dietVegRatio: parseInt(e.target.value) })}
                aria-label="Diet swap slider: 0 to 100% millet and vegetarian meals"
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-green"
              />
              <div className="flex justify-between text-[10px] text-gray-500 font-medium">
                <span>Standard Baseline Diet</span>
                <span>Flexitarian focus</span>
                <span>Fully Millet-focused eco</span>
              </div>
            </div>

            {/* Slider 3: AC cooling timer setup */}
            {profile.acUsage !== "No AC" ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-heading font-bold text-white flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-500" />
                    AC Switch-Off timer
                  </span>
                  <span className="font-space font-extrabold text-xs text-brand-green bg-brand-green/10 py-1 px-2.5 rounded-lg border border-brand-green/15 text-right">
                    Cut {simulator.acHoursReduction} hrs / day
                  </span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Avoid carbon intensive coal grid power during night cycles using a 2-hour sleep timer.
                </p>
                <input
                  type="range"
                  min="0"
                  max={profile.acHours}
                  step="1"
                  value={simulator.acHoursReduction}
                  onChange={(e) => setSimulator({ ...simulator, acHoursReduction: parseInt(e.target.value) })}
                  aria-label={`AC hours reduction slider: 0 to ${profile.acHours} hours per day`}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-green"
                />
                <div className="flex justify-between text-[10px] text-gray-500 font-medium font-sans">
                  <span>0 hrs (Heavy AC run)</span>
                  <span>Trim {Math.round(profile.acHours/2)} hrs</span>
                  <span>Switch Off completely</span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-brand-green/5 border border-brand-green/10 text-xs text-gray-400 leading-relaxed">
                🌱 **AC Customization:** Air conditioners are already bypassed in your active lifestyle profile setup. You have already fully optimized this segment!
              </div>
            )}

            {/* Slider 4: Solar Rooftop mount panel */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="font-heading font-bold text-white flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-yellow-400" />
                  Rooftop Solar Installation
                </span>
                <span className="font-space font-extrabold text-xs text-brand-green bg-brand-green/10 py-1 px-2.5 rounded-lg border border-brand-green/15 text-right">
                  {simulator.solarCapacity === 0 ? "Grid only" : `${simulator.solarCapacity} kW Capacity`}
                </span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                Generate clean, zero-carbon solar credits and offset your household dependency on local state coal power plants.
              </p>
              <input
                type="range"
                min="0"
                max="5"
                step="1"
                value={simulator.solarCapacity}
                onChange={(e) => setSimulator({ ...simulator, solarCapacity: parseInt(e.target.value) })}
                aria-label="Solar capacity slider: 0 to 5 kW rooftop installation"
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-green"
              />
              <div className="flex justify-between text-[10px] text-gray-500 font-medium">
                <span>Grid Dependent</span>
                <span>2 kW (Ideal apartment)</span>
                <span>5 kW (Rooftop solar king)</span>
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: Gorgeous before-and-after cards & fintech financial planning outputs */}
        <div id="sim-right-cards" className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          
          {/* Section: Before and After state displays */}
          <div id="comparison-deck" className="glass-premium p-6 rounded-3xl border border-white/10 space-y-6">
            
            <span className="text-xs font-mono tracking-widest text-brand-teal uppercase font-bold block border-b border-white/5 pb-2 text-center">Lifestyle Comparison Projection</span>

            <div className="grid grid-cols-2 gap-4">
              
              {/* Box A: CURRENT LIFESTYLE */}
              <div className="bg-white/5 border border-white/5 p-4 rounded-2xl flex flex-col justify-between text-center space-y-2">
                <span className="text-[10px] text-gray-400 font-bold tracking-wider uppercase">Current Profile</span>
                <div className="text-2xl font-space font-extrabold text-white">{(currentFootprint / 1000).toFixed(2)} <span className="text-xs text-gray-400 font-sans block mt-0.5">MT CO2e/yr</span></div>
                <span className="text-[10px] py-0.5 px-2 bg-red-500/10 text-red-400 border border-red-500/15 rounded-md self-center font-medium">Urban baseline</span>
              </div>

              {/* Box B: FUTURE LIFESTYLE */}
              <div className="bg-brand-green/5 border border-brand-green/20 p-4 rounded-2xl flex flex-col justify-between text-center space-y-2">
                <span className="text-[10px] text-brand-green font-bold tracking-wider uppercase">Future Swap</span>
                <div className="text-2xl font-space font-extrabold text-brand-green">{(metrics.newFootprintKg / 1000).toFixed(2)} <span className="text-xs text-gray-400 font-sans block mt-0.5">MT CO2e/yr</span></div>
                <span className="text-[10px] py-0.5 px-2 bg-brand-green/10 text-brand-green border border-brand-green/15 rounded-md self-center font-semibold">Eco optimized</span>
              </div>

            </div>

            {/* Interactive Dynamic Metrics Indicator */}
            <div className="space-y-4 pt-2">
              
              {/* Money representation */}
              <div className="flex justify-between items-center bg-white/5 border border-white/5 p-3.5 rounded-xl">
                <div className="space-y-0.5 text-left">
                  <span className="text-[10px] text-gray-400 tracking-wider font-semibold uppercase block">Annual Money Saved</span>
                  <span className="text-xs text-gray-400">Lower utility fees & fuel</span>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-space font-extrabold text-emerald-400 block">₹{metrics.moneySavedInr.toLocaleString()}</span>
                  <span className="text-[10px] text-emerald-400 font-semibold font-mono">/ year cash back</span>
                </div>
              </div>

              {/* Carbon saved representation */}
              <div className="flex justify-between items-center bg-white/5 border border-white/5 p-3.5 rounded-xl">
                <div className="space-y-0.5 text-left">
                  <span className="text-[10px] text-gray-400 tracking-wider font-semibold uppercase block">Annual Carbon Offset</span>
                  <span className="text-xs text-gray-400">Prevented greenhouse gas</span>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-space font-extrabold text-brand-green block">{metrics.carbonSavedKg.toLocaleString()} kg</span>
                  <span className="text-[10px] text-brand-green font-semibold">CO2e displaced</span>
                </div>
              </div>

              {/* Trees saved representation */}
              <div className="flex justify-between items-center bg-white/5 border border-white/5 p-3.5 rounded-xl">
                <div className="space-y-0.5 text-left">
                  <span className="text-[10px] text-gray-400 tracking-wider font-semibold uppercase block">India Arbor Equivalent</span>
                  <span className="text-xs text-gray-400">Carbon absorption proxy</span>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-space font-extrabold text-brand-teal flex items-center justify-end gap-1 font-mono">
                    <Trees className="w-5 h-5 text-brand-teal" />
                    {metrics.equivalentTrees}
                  </span>
                  <span className="text-[10px] text-brand-teal font-semibold">Banyan saplings</span>
                </div>
              </div>

            </div>

          </div>

          {/* Fintech / Subsidy info */}
          <div className="glass-premium p-6 rounded-3xl border border-white/10 space-y-2">
            <h4 id="subsidy-card-header" className="text-xs font-bold font-heading text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              Did you know?
            </h4>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Indian households using solar installations under the **PM-Surya Ghar** scheme can claim direct national capital supports. This offsets your monthly electricity bill to practically zero while contributing dynamic clean energy back into town grids.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
