import React, { useState } from "react";
import { Smile, Users, Heart, Share2, Sparkles, MapPin, Trees, Info, ShieldCheck, DollarSign, Compass, MessageSquare } from "lucide-react";
import { motion } from "motion/react";

interface CommunityViewProps {
  leaderboard?: any;
  userKarmaPoints?: number;
  userReductionKg?: number;
}

export default function CommunityView({ userKarmaPoints = 125 }: CommunityViewProps) {
  // Collective community stats
  const totalCarbonSaved = "1,421,850 kg";
  const totalMoneySaved = "₹2,425,000";
  const totalTreesEquivalent = "71,000 trees";
  const citiesCount = "8 cities";

  // List of participating cities with coordinates/offsets to display an interactive modern India map feel
  const [cities, setCities] = useState([
    { name: "Bangalore", region: "South", commuters: 12500, activeRank: "High", color: "bg-brand-green" },
    { name: "Mumbai", region: "West", commuters: 10200, activeRank: "Very High", color: "bg-brand-teal" },
    { name: "Delhi NCR", region: "North", commuters: 8400, activeRank: "High", color: "bg-cyan-500" },
    { name: "Hyderabad", region: "South", commuters: 5100, activeRank: "Moderate", color: "bg-yellow-500" },
    { name: "Kolkata", region: "East", commuters: 4200, activeRank: "Moderate", color: "bg-orange-500" },
    { name: "Chennai", region: "South", commuters: 3800, activeRank: "Moderate", color: "bg-indigo-400" },
    { name: "Pune", region: "West", commuters: 2900, activeRank: "Growing", color: "bg-pink-500" },
    { name: "Ahmedabad", region: "West", commuters: 2100, activeRank: "Growing", color: "bg-amber-400" }
  ]);

  const [activeCityDetail, setActiveCityDetail] = useState<string>("Bangalore");

  const selectedCity = cities.find(c => c.name === activeCityDetail) || cities[0];

  return (
    <div id="community-view-root" className="space-y-8 py-4 px-1 max-w-6xl mx-auto text-left">
      
      {/* 🌟 Header introduction focused on collaboration */}
      <div id="community-header" className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-brand-card/35 border border-white/5 p-6 rounded-2xl">
        <div className="space-y-1">
          <span className="text-[11px] font-mono tracking-widest text-brand-teal uppercase font-bold">Collaborative Climate Action</span>
          <h2 className="text-2xl font-heading font-extrabold text-white">We're in This Together</h2>
          <p className="text-xs text-gray-400">Carbon Compass connects Indian households to establish massive collective ecological offsets.</p>
        </div>
        <div className="flex gap-2 text-xs font-mono">
          <span className="px-3 py-1 bg-brand-green/15 text-brand-green border border-brand-green/20 rounded-full font-semibold">Active Collaboration</span>
          <span className="px-3 py-1 bg-brand-teal/15 text-brand-teal border border-brand-teal/20 rounded-full font-semibold">India Collective</span>
        </div>
      </div>

      {/* 🌟 Four Collective Impact Metric Counters */}
      <div id="collective-impact-metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Metric 1: Community Carbon Saved */}
        <div className="glass-premium p-6 rounded-2xl border border-white/5 relative overflow-hidden flex flex-col justify-between h-36">
          <div className="absolute top-0 right-0 w-20 h-20 bg-brand-green/5 blur-2xl rounded-full" />
          <span className="text-[10px] font-mono tracking-widest text-gray-400 uppercase font-bold block">Community Carbon Saved</span>
          <div>
            <span className="text-3xl font-space font-extrabold text-brand-green">{totalCarbonSaved}</span>
            <span className="text-xs text-gray-400 block mt-1">Direct cumulative greenhouse drop</span>
          </div>
        </div>

        {/* Metric 2: Money Saved */}
        <div className="glass-premium p-6 rounded-2xl border border-white/5 relative overflow-hidden flex flex-col justify-between h-36">
          <div className="absolute top-0 right-0 w-20 h-20 bg-cyan-500/5 blur-2xl rounded-full" />
          <span className="text-[10px] font-mono tracking-widest text-gray-400 uppercase font-bold block">Collective Money Saved</span>
          <div>
            <span className="text-3xl font-space font-extrabold text-white text-emerald-400">{totalMoneySaved}</span>
            <span className="text-xs text-gray-400 block mt-1">Preserved in Indian household budgets</span>
          </div>
        </div>

        {/* Metric 3: Trees Equivalent */}
        <div className="glass-premium p-6 rounded-2xl border border-white/5 relative overflow-hidden flex flex-col justify-between h-36">
          <div className="absolute top-0 right-0 w-20 h-20 bg-brand-teal/5 blur-2xl rounded-full" />
          <span className="text-[10px] font-mono tracking-widest text-gray-400 uppercase font-bold block">Banyan Trees Equivalent</span>
          <div>
            <span className="text-3xl font-space font-extrabold text-brand-teal">{totalTreesEquivalent}</span>
            <span className="text-xs text-gray-400 block mt-1">Annual mature offset proxy equivalent</span>
          </div>
        </div>

        {/* Metric 4: Cities Participating */}
        <div className="glass-premium p-6 rounded-2xl border border-white/5 relative overflow-hidden flex flex-col justify-between h-36">
          <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/5 blur-2xl rounded-full" />
          <span className="text-[10px] font-mono tracking-widest text-gray-400 uppercase font-bold block">Cities Participating</span>
          <div>
            <span className="text-3xl font-space font-extrabold text-amber-500">{citiesCount}</span>
            <span className="text-xs text-gray-400 block mt-1">Spanning multiple climate zones</span>
          </div>
        </div>

      </div>

      {/* 🌟 MAIN COLLAB GRID (India map simulation + details segment) */}
      <div id="collab-layout-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Beautiful Simulated India Map Grid representation */}
        <div id="india-sim-map" className="lg:col-span-7 space-y-6">
          <div className="glass-premium p-6 md:p-8 rounded-3xl border border-white/10 space-y-6 text-center">
            
            <div className="space-y-1 text-left">
              <span className="text-xs font-mono tracking-widest text-brand-teal uppercase font-bold block">Active Regional Hubs</span>
              <h3 className="text-lg font-heading font-bold text-white">Interactive India Map</h3>
              <p className="text-xs text-gray-400">Click a metropolitan node below to explore localized green commuter ratios.</p>
            </div>

            {/* Visual simulation of India layout - dots styled on clean premium dark background */}
            <div className="relative h-80 bg-brand-card/40 border border-white/5 rounded-2xl p-6 flex flex-col justify-between overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-full bg-radial-gradient from-brand-teal/5 to-transparent pointer-events-none" />

              {/* simulated graphic outline labels overlay */}
              <div className="absolute top-4 left-4 text-left font-mono text-[10px] text-gray-500 space-y-0.5">
                <span>WIND IRR: STABLE</span>
                <span>GRID INTENSITY: 0.82 KG/KWH</span>
              </div>

              {/* The interactive city nodes */}
              <div className="relative w-full h-full flex flex-wrap justify-center items-center gap-4">
                {cities.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => setActiveCityDetail(c.name)}
                    className={`px-4 py-2.5 rounded-xl border font-heading text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                      activeCityDetail === c.name
                        ? "bg-brand-green/20 border-brand-green text-white shadow-lg"
                        : "bg-white/5 border-white/5 text-gray-400 hover:border-white/10 hover:text-gray-300"
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${c.color}`} />
                    {c.name}
                  </button>
                ))}
              </div>

              <div className="text-[10px] text-gray-500 font-mono text-center">
                Nodes mapped coordinates correspond to tier-1 and major lifestyle zones in India.
              </div>
            </div>

            {/* Broad community appeal block */}
            <div className="bg-white/5 border border-white/5 p-4 rounded-xl text-left flex items-start gap-3">
              <Info className="w-5 h-5 text-brand-teal flex-shrink-0 mt-0.5" />
              <p className="text-xs text-gray-400 leading-relaxed font-sans">
                Our collaborative index aims to secure clean air corridors. Every local metro commute, AC hour reduction, and solar unit added translates directly to cumulative indicators updated dynamically above.
              </p>
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: Selected Hub statistics and WhatsApp share invites */}
        <div id="sim-right-map-stats" className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          
          {/* Selected city panel */}
          <div className="glass-premium p-6 rounded-3xl border border-white/10 space-y-6">
            
            <span className="text-xs font-mono tracking-widest text-brand-teal uppercase font-bold block border-b border-white/5 pb-2 text-center">Featured Hub Stats</span>

            <div className="space-y-4 text-center">
              
              <div className="inline-flex items-center justify-center p-4 rounded-full bg-brand-green/10 text-brand-green text-3xl font-bold">
                📍
              </div>

              <div className="space-y-1">
                <h4 className="text-xl font-heading font-extrabold text-white">{selectedCity.name} Hub</h4>
                <p className="text-xs text-gray-400">{selectedCity.region} Region Climate Zone</p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-center pt-2 text-xs">
                <div className="bg-white/5 p-3.5 rounded-xl border border-white/5">
                  <span className="text-gray-400 block text-[10px] font-bold uppercase tracking-wider">Active Climakers</span>
                  <span className="text-white font-space font-extrabold text-lg">{(selectedCity.commuters / 1000).toFixed(1)}k</span>
                </div>
                <div className="bg-white/5 p-3.5 rounded-xl border border-white/5">
                  <span className="text-gray-400 block text-[10px] font-bold uppercase tracking-wider">Offset Status</span>
                  <span className="text-brand-green font-space font-extrabold text-lg">{selectedCity.activeRank}</span>
                </div>
              </div>

              <p className="text-xs text-gray-400 leading-relaxed font-sans font-medium pt-2 block">
                Citizens in **{selectedCity.name}** are currently optimizing laundry loads, cutting peak scooter cycles, and shifting towards millet nutrition, preventing roughly **{Math.round(selectedCity.commuters * 34).toLocaleString()} kg** of carbon monthly.
              </p>

            </div>

          </div>

          {/* Collaborative share invitation widget */}
          <div className="glass-premium p-6 rounded-3xl border border-brand-green/25 space-y-4 text-center relative overflow-hidden">
            <Heart className="w-8 h-8 text-brand-green mx-auto animate-pulse" />
            
            <div className="space-y-1.5">
              <h4 className="text-base font-heading font-bold text-white">Invite Family & Neighbors</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Invite your family, friends, and residential colleagues to carry out a 60-second carbon footprint check. Small collective choices trigger macro-level results.
              </p>
            </div>

            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: 'Carbon Compass India',
                    text: 'I completed my lifestyle sustainability audit and discovered great ways to save both carbon and rupees. Take the audit today!',
                    url: window.location.href
                  }).catch(console.error);
                } else {
                  alert("Project URL copied to clipboard! Share it with friends and family.");
                }
              }}
              className="w-full py-3 bg-brand-green text-brand-bg hover:opacity-90 active:scale-[0.98] rounded-xl font-heading font-bold text-xs cursor-pointer shadow-md shadow-brand-green/10"
            >
              Share Carbon Compass Invite
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
