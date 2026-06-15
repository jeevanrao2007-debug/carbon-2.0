import React, { useState, memo, useCallback, useId, useEffect } from "react";
import { UserProfile } from "../types";
import { calculateIndianFootprint } from "../utils";
import {
  ChevronRight, ChevronLeft, Check, Compass,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AssessmentQuizProps {
  onComplete: (profile: UserProfile) => void;
  initialProfile: UserProfile;
}

const TRANSPORT_OPTIONS = [
  { id: "Walking", icon: "🚶", label: "Walking",  desc: "No fossil footprint" },
  { id: "Cycle",   icon: "🚲", label: "Cycle",    desc: "Eco physical workout" },
  { id: "Metro",   icon: "🚇", label: "Metro",    desc: "Fast & low carbon" },
  { id: "Bus",     icon: "🚌", label: "Bus",      desc: "Shared public transit" },
  { id: "Scooter", icon: "🛵", label: "Scooter",  desc: "Typical two-wheeler" },
  { id: "Car",     icon: "🚗", label: "Car",      desc: "Personal fuel sedan" },
  { id: "Cab",     icon: "🚕", label: "Cab",      desc: "Premium ridesharing" },
] as const;

const DIET_OPTIONS = [
  { id: "Vegetarian", icon: "🥦", label: "Vegetarian",  desc: "Classic grains, home-cooked dal, and moderate paneer dairy" },
  { id: "Eggetarian", icon: "🥚", label: "Eggetarian",  desc: "Vegetables with eggs — highly optimal carbon balance" },
  { id: "Mixed",      icon: "🍛", label: "Mixed Diet",  desc: "Balanced vegetables with poultry or fish curry" },
  { id: "Heavy Meat", icon: "🍖", label: "Heavy Meat",  desc: "Frequent poultry, mutton, or packaged non-veg cuisines" },
] as const;

const AssessmentQuiz = memo(function AssessmentQuiz({
  onComplete,
  initialProfile,
}: AssessmentQuizProps) {
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const [transportChoice, setTransportChoice] = useState("Metro");
  const [dietChoice, setDietChoice] = useState("Vegetarian");
  const [acHoursChoice, setAcHoursChoice] = useState(6);
  const [deliveryCount, setDeliveryCount] = useState(8);

  // Unique IDs for group labelling (React 18 useId)
  const transportGroupId = useId();
  const dietGroupId = useId();

  const handleNext = useCallback(() => {
    if (step < totalSteps) {
      setStep((s) => s + 1);
      return;
    }

    // Map friendly quiz answers to structured UserProfile
    let transportMode: UserProfile["transportMode"] = "Petrol";
    let transportDistance = 60;
    if (transportChoice === "Walking" || transportChoice === "Cycle") {
      transportMode = "None"; transportDistance = 0;
    } else if (transportChoice === "Metro" || transportChoice === "Bus") {
      transportMode = "Metro/Train"; transportDistance = 90;
    } else if (transportChoice === "Scooter") {
      transportMode = "CNG"; transportDistance = 50;
    } else if (transportChoice === "Car") {
      transportMode = "Petrol"; transportDistance = 80;
    } else if (transportChoice === "Cab") {
      transportMode = "Diesel"; transportDistance = 70;
    }

    let dietType: UserProfile["dietType"] = "Standard Indian";
    if (dietChoice === "Vegetarian") dietType = "Vegetarian";
    else if (dietChoice === "Eggetarian" || dietChoice === "Vegan") dietType = "Millet-focused";
    else if (dietChoice === "Mixed") dietType = "Standard Indian";
    else if (dietChoice === "Heavy Meat") dietType = "High Paneer/Dairy";

    const mappedProfile: UserProfile = {
      ...initialProfile,
      transportMode,
      transportDistance,
      dietType,
      acUsage: acHoursChoice > 0 ? "Standard 3-Star" : "No AC",
      acHours: acHoursChoice,
      deliveryFreq:
        deliveryCount > 10 ? "Daily" : deliveryCount > 3 ? "Few times/week" : "Rarely",
      electricityBill: acHoursChoice * 500 + 2000,
      lpgMonths: 2,
      shoppingFreq: "Weekly",
    };

    mappedProfile.carbonFootprint = calculateIndianFootprint(mappedProfile);
    onComplete(mappedProfile);
  }, [step, transportChoice, dietChoice, acHoursChoice, deliveryCount, initialProfile, onComplete]);

  const handleBack = useCallback(() => {
    if (step > 1) setStep((s) => s - 1);
  }, [step]);

  // ── Accessibility: Keyboard navigation for quiz steps ──────────────────────
  // Arrow keys (Left/Right) navigate between steps, Enter advances
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't interfere if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key === "ArrowRight" || e.key === "Enter") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleBack();
      } else if (e.key === "Escape") {
        e.preventDefault();
        // Could close quiz here if needed
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, handleBack]);

  // Live score preview
  const transportScoreOffset =
    transportChoice === "Walking" || transportChoice === "Cycle" ? 0 :
    transportChoice === "Metro"  || transportChoice === "Bus"    ? 120 :
    transportChoice === "Scooter" ? 380 :
    transportChoice === "Car"     ? 850 : 1200;

  const dietScoreOffset =
    dietChoice === "Vegetarian" ? 600 :
    dietChoice === "Eggetarian" ? 750 :
    dietChoice === "Mixed"      ? 1150 : 1600;

  const acScoreOffset = acHoursChoice * 220;
  const deliveryScoreOffset = deliveryCount * 25;
  const currentLiveFootprint = Math.round(
    transportScoreOffset + dietScoreOffset + acScoreOffset + deliveryScoreOffset + 350
  );
  const liveGreenScore = Math.max(32, Math.min(99, Math.round(112 - currentLiveFootprint / 52)));

  return (
    <div id="quiz-assessment-root" className="max-w-4xl mx-auto py-4 space-y-6">

      <h1 className="sr-only">60-Second Carbon Check — Sustainability Profile Assessment</h1>

      {/* Progress header */}
      <div id="quiz-header" className="flex justify-between items-center bg-brand-card/35 border border-white/5 p-4 rounded-2xl">
        <div className="space-y-1">
          <span className="text-[11px] font-mono tracking-widest text-brand-teal uppercase font-bold">60-Second Carbon Check</span>
          <h2 className="text-lg font-heading font-extrabold text-white">Your Sustainability Profile</h2>
        </div>
        <div id="quiz-stepper" className="flex items-center gap-3" aria-label={`Step ${step} of ${totalSteps}`}>
          <span className="text-xs text-gray-400 font-medium" aria-live="polite">Question {step} of {totalSteps}</span>
          <div className="flex gap-1" role="presentation">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className={`h-1.5 w-6 rounded-full transition-all duration-300 ${
                  i + 1 <= step ? "bg-brand-green" : "bg-white/10"
                }`}
                aria-label={i + 1 <= step ? `Step ${i + 1} complete` : `Step ${i + 1} pending`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div id="quiz-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Quiz card */}
        <div id="quiz-left" className="lg:col-span-8">
          <div className="glass-premium p-8 rounded-3xl border border-white/10 shadow-xl min-h-[400px] flex flex-col justify-between">

            {/* Live region so screen readers announce step changes */}
            <div aria-live="polite" aria-atomic="true" className="sr-only">
              {step === 1 && "Question 1: How do you usually travel?"}
              {step === 2 && "Question 2: What best describes your diet?"}
              {step === 3 && "Question 3: How often do you use AC?"}
              {step === 4 && "Question 4: Monthly food delivery orders?"}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >

                {/* STEP 1: Transport */}
                {step === 1 && (
                  <div className="space-y-6">
                    <div className="space-y-1">
                      <span className="text-xs text-brand-green font-semibold uppercase tracking-wider block font-heading">TRAVELLING ROUTINE</span>
                      <h3 id={transportGroupId} className="text-2xl font-heading font-bold text-white">How do you usually travel?</h3>
                      <p className="text-gray-400 text-xs">Select your primary daily or weekly commuting choice</p>
                    </div>
                    <div
                      className="grid grid-cols-2 md:grid-cols-3 gap-3 pt-2"
                      role="group"
                      aria-labelledby={transportGroupId}
                    >
                      {TRANSPORT_OPTIONS.map((opt) => {
                        const selected = transportChoice === opt.id;
                        return (
                          <button
                            key={opt.id}
                            onClick={() => setTransportChoice(opt.id)}
                            aria-pressed={selected}
                            aria-label={`${opt.label}: ${opt.desc}`}
                            className={`p-4 rounded-xl text-left border transition-all cursor-pointer relative overflow-hidden group ${
                              selected
                                ? "bg-brand-green/15 border-brand-green text-white shadow-lg"
                                : "bg-white/5 border-white/5 text-gray-300 hover:bg-white/10 hover:border-white/10"
                            }`}
                          >
                            <span className="text-2xl block mb-2" aria-hidden="true">{opt.icon}</span>
                            <span className="font-heading font-bold text-sm block text-white">{opt.label}</span>
                            <span className="text-[10px] text-gray-400 group-hover:text-gray-300 transition-colors">{opt.desc}</span>
                            {selected && (
                              <div className="absolute top-2 right-2 w-4 h-4 bg-brand-green rounded-full flex items-center justify-center" aria-hidden="true">
                                <Check className="w-3 h-3 text-brand-bg" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 2: Diet */}
                {step === 2 && (
                  <div className="space-y-6">
                    <div className="space-y-1">
                      <span className="text-xs text-brand-green font-semibold uppercase tracking-wider block font-heading">NUTRITIONAL HABITS</span>
                      <h3 id={dietGroupId} className="text-2xl font-heading font-bold text-white">What best describes your diet?</h3>
                      <p className="text-gray-400 text-xs">Different diets generate unique agricultural pressures on Indian fertile soil</p>
                    </div>
                    <div
                      className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2"
                      role="group"
                      aria-labelledby={dietGroupId}
                    >
                      {DIET_OPTIONS.map((opt) => {
                        const selected = dietChoice === opt.id;
                        return (
                          <button
                            key={opt.id}
                            onClick={() => setDietChoice(opt.id)}
                            aria-pressed={selected}
                            aria-label={`${opt.label}: ${opt.desc}`}
                            className={`p-5 rounded-xl text-left border transition-all cursor-pointer flex gap-4 items-center relative overflow-hidden group ${
                              selected
                                ? "bg-brand-green/15 border-brand-green text-white shadow-lg"
                                : "bg-white/5 border-white/5 text-gray-300 hover:bg-white/10 hover:border-white/10"
                            }`}
                          >
                            <span className="text-3xl" aria-hidden="true">{opt.icon}</span>
                            <div className="space-y-0.5">
                              <span className="font-heading font-bold text-sm block text-white">{opt.label}</span>
                              <span className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors leading-relaxed block">{opt.desc}</span>
                            </div>
                            {selected && (
                              <div className="absolute top-3 right-3 w-4 h-4 bg-brand-green rounded-full flex items-center justify-center" aria-hidden="true">
                                <Check className="w-3 h-3 text-brand-bg" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 3: AC */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div className="space-y-1">
                      <span className="text-xs text-brand-green font-semibold uppercase tracking-wider block font-heading">DOMESTIC AIR CONDITIONING</span>
                      <h3 className="text-2xl font-heading font-bold text-white">How often do you use AC?</h3>
                      <p className="text-gray-400 text-xs">Run hours significantly influence grid coal consumption in major Indian metropolitan regions</p>
                    </div>
                    <div className="space-y-6 pt-4">
                      <div className="bg-white/5 border border-white/5 rounded-2xl p-6 text-center space-y-4">
                        <span className="text-[11px] font-mono tracking-widest text-brand-teal uppercase font-bold">Daily AC operation duration</span>
                        <div className="text-4xl font-space font-extrabold text-white flex justify-center items-baseline gap-1.5" aria-live="polite">
                          <span>{acHoursChoice}</span>
                          <span className="text-base text-gray-400 font-normal">hours / day</span>
                        </div>
                        <label htmlFor="ac-hours-slider" className="sr-only">
                          Daily air conditioning usage: {acHoursChoice} hours
                        </label>
                        <input
                          id="ac-hours-slider"
                          type="range"
                          min="0" max="24" step="1"
                          value={acHoursChoice}
                          onChange={(e) => setAcHoursChoice(Number(e.target.value))}
                          aria-valuemin={0}
                          aria-valuemax={24}
                          aria-valuenow={acHoursChoice}
                          aria-valuetext={`${acHoursChoice} hours per day`}
                          className="w-full h-1.5 bg-white/15 rounded-lg appearance-none cursor-pointer accent-brand-green"
                        />
                        <div className="flex justify-between text-[11px] text-gray-500 font-medium" aria-hidden="true">
                          <span>0 hrs (Fan only)</span><span>6 hrs</span><span>12 hrs</span><span>24 hrs</span>
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-brand-green/5 border border-brand-green/10 text-xs text-gray-400 leading-relaxed">
                        ✨ <strong className="text-brand-green">Saving Tip:</strong> Restricting AC to 5 hours daily can reduce your monthly power bill by up to ₹1,120.
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 4: Deliveries */}
                {step === 4 && (
                  <div className="space-y-6">
                    <div className="space-y-1">
                      <span className="text-xs text-brand-green font-semibold uppercase tracking-wider block font-heading">LOGISTIC FOOTPRINT</span>
                      <h3 className="text-2xl font-heading font-bold text-white">Monthly food delivery orders?</h3>
                      <p className="text-gray-400 text-xs">Swiggy, Zomato, and quick-commerce deliveries generate packaging waste and shipping emissions</p>
                    </div>
                    <div className="space-y-6 pt-4">
                      <div className="bg-white/5 border border-white/5 rounded-2xl p-6 text-center space-y-4">
                        <span className="text-[11px] font-mono tracking-widest text-brand-teal uppercase font-bold">Orders per month</span>
                        <div className="text-4xl font-space font-extrabold text-white flex justify-center items-baseline gap-1.5" aria-live="polite">
                          <span>{deliveryCount}</span>
                          <span className="text-base text-gray-400 font-normal">deliveries / mo</span>
                        </div>
                        <label htmlFor="deliveries-slider" className="sr-only">
                          Monthly food delivery orders: {deliveryCount}
                        </label>
                        <input
                          id="deliveries-slider"
                          type="range"
                          min="0" max="40" step="1"
                          value={deliveryCount}
                          onChange={(e) => setDeliveryCount(Number(e.target.value))}
                          aria-valuemin={0}
                          aria-valuemax={40}
                          aria-valuenow={deliveryCount}
                          aria-valuetext={`${deliveryCount} deliveries per month`}
                          className="w-full h-1.5 bg-white/15 rounded-lg appearance-none cursor-pointer accent-brand-green"
                        />
                        <div className="flex justify-between text-[11px] text-gray-500 font-medium" aria-hidden="true">
                          <span>0 (Home cook)</span><span>10 (Occasional)</span><span>25 (Regular)</span><span>40+ (Daily)</span>
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 text-xs text-gray-400 leading-relaxed">
                        💡 <strong className="text-amber-500">Savings insight:</strong> Grouping multiple deliveries or dining offline offsets delivery carbon while saving on delivery fees.
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex justify-between items-center border-t border-white/5 pt-6 mt-8">
              <button
                onClick={handleBack}
                disabled={step === 1}
                aria-label="Go to previous question"
                className={`py-3 px-6 rounded-xl text-xs font-semibold border border-white/10 text-gray-300 hover:bg-white/5 transition-all flex items-center gap-1.5 ${
                  step === 1 ? "opacity-20 cursor-not-allowed" : "cursor-pointer"
                }`}
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                Previous Step
              </button>
              <button
                onClick={handleNext}
                aria-label={step === totalSteps ? "Generate my carbon footprint plan" : "Go to next question"}
                className="py-3 px-8 rounded-xl text-xs font-semibold bg-brand-green text-brand-bg hover:opacity-90 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-brand-green/10"
              >
                {step === totalSteps ? "Generate My Plan" : "Continue"}
                <ChevronRight className="w-4 h-4 text-brand-bg" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Live score panel */}
        <div id="quiz-right" className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
          <div className="glass-premium p-6 rounded-3xl border border-brand-green/20 space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-28 h-28 bg-brand-green/5 blur-3xl rounded-full" aria-hidden="true" />
            <div className="text-center space-y-1">
              <Compass className="w-6 h-6 text-brand-teal mx-auto animate-spin" style={{ animationDuration: "45s" }} aria-hidden="true" />
              <span className="text-[10px] text-gray-400 tracking-wider font-mono block uppercase">Real-Time Estimator</span>
            </div>
            <div className="text-center space-y-2" aria-live="polite" aria-label={`Estimated green score: ${liveGreenScore} out of 100`}>
              <span className="text-xs text-gray-400 block font-medium">Estimated Green Score</span>
              <div className="inline-flex flex-col items-center justify-center p-6 rounded-full bg-brand-green/5 border border-brand-green/15 w-32 h-32">
                <span className="text-4xl font-space font-extrabold text-brand-green" aria-hidden="true">{liveGreenScore}</span>
                <span className="text-[10px] text-gray-400 font-medium" aria-hidden="true">/ 100</span>
              </div>
              <div className="pt-2">
                <span className="text-[11px] px-3 py-1 rounded-full bg-brand-teal/10 text-brand-teal border border-brand-teal/20 font-semibold uppercase tracking-wider font-mono">
                  {liveGreenScore >= 80 ? "🌿 High Efficiency" : liveGreenScore >= 65 ? "⚖️ Moderate Impact" : "🚨 Heavy Footprint"}
                </span>
              </div>
            </div>
            <div className="border-t border-white/5 pt-4 space-y-3 text-xs text-gray-400 font-sans">
              <div className="flex justify-between items-center">
                <span>Estimated Footprint:</span>
                <span className="font-space font-extrabold text-white text-sm">{(currentLiveFootprint / 1000).toFixed(2)} MT / yr</span>
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden" role="presentation">
                <div
                  className="bg-brand-green h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (currentLiveFootprint / 4500) * 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-gray-500 font-mono" aria-hidden="true">
                <span>0.5T</span><span>Avg (1.9T)</span><span>4.0T+</span>
              </div>
            </div>
            <div className="text-[10px] text-gray-500 font-mono text-center pt-2 italic border-t border-white/5">
              Live updates reflect selected choices instantly.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default AssessmentQuiz;
