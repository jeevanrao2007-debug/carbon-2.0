import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Sparkles, DollarSign, Leaf, RefreshCw, ArrowRight } from "lucide-react";
import { motion } from "motion/react";

interface LandingViewProps {
  onStartQuiz: () => void;
  onNavigate: (tab: string) => void;
}

export default function LandingView({ onStartQuiz, onNavigate }: LandingViewProps) {
  const [transportRatio, setTransportRatio] = useState<number>(30);
  const [orders, setOrders] = useState<number>(12);
  const [acHours, setAcHours] = useState<number>(8);

  // 1. Particle Background Setup
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroWrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = heroWrapperRef.current;
    if (!canvas || !wrapper) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = wrapper.offsetWidth;
    let height = wrapper.offsetHeight;
    canvas.width = width;
    canvas.height = height;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === wrapper) {
          width = entry.contentRect.width || wrapper.offsetWidth;
          height = entry.contentRect.height || wrapper.offsetHeight;
          canvas.width = width;
          canvas.height = height;
        }
      }
    });
    resizeObserver.observe(wrapper);

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
    }

    const particleCount = 60;
    const particles: Particle[] = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -(Math.random() * 0.4 + 0.1),
      radius: Math.random() * 1.5 + 1.5,
    }));

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw and update dots
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) {
          p.y = height;
          p.x = Math.random() * width;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#4ade80";
        ctx.fill();
      });

      // Efficient distance check O(n^2) optimized using Math.hypot instead of Math.sqrt
      ctx.lineWidth = 0.8;
      for (let i = 0; i < particleCount; i++) {
        for (let j = i + 1; j < particleCount; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          // Avoid expensive Math.hypot if bounding box fails
          if (Math.abs(dx) > 80 || Math.abs(dy) > 80) continue;
          
          const dist = Math.hypot(dx, dy);

          if (dist < 80) {
            const alpha = (1 - dist / 80) * 0.12;
            ctx.strokeStyle = `rgba(74, 222, 128, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, []);

  // 2. Typing animation
  const [typedText, setTypedText] = useState("");

  useEffect(() => {
    const fullText = "Live Smarter.";
    let currentIndex = 0;

    const timeoutId = setTimeout(() => {
      const intervalId = setInterval(() => {
        if (currentIndex < fullText.length) {
          currentIndex++;
          setTypedText(fullText.substring(0, currentIndex));
        } else {
          clearInterval(intervalId);
        }
      }, 80);
      return () => clearInterval(intervalId);
    }, 600);

    return () => clearTimeout(timeoutId);
  }, []);

  // 3. Counter roll-up
  const trackerCardRef = useRef<HTMLDivElement | null>(null);
  const [greenScoreCount, setGreenScoreCount] = useState(0);
  const [savingsCount, setSavingsCount] = useState(0);
  const [reductionCount, setReductionCount] = useState(0);

  useEffect(() => {
    const element = trackerCardRef.current;
    if (!element) return;

    let startTime: number | null = null;
    let animationFrameId: number;

    const targetGreenScore = 72;
    const targetSavings = 1250;
    const targetReduction = 18;
    const duration = 1800;

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easeProgress = easeOutCubic(progress);

      setGreenScoreCount(Math.round(easeProgress * targetGreenScore));
      setSavingsCount(Math.round(easeProgress * targetSavings));
      setReductionCount(Math.round(easeProgress * targetReduction));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animationFrameId = requestAnimationFrame(step);
            observer.unobserve(element);
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // 4. 3D tilt state
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({
    transform: "perspective(600px) rotateX(0deg) rotateY(0deg)",
    transition: "transform 0.3s ease",
  });
  const tiltFrameRef = useRef<number | null>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const card = trackerCardRef.current;
    if (!card) return;
    if (tiltFrameRef.current !== null) cancelAnimationFrame(tiltFrameRef.current);

    const { clientX, clientY } = e;

    tiltFrameRef.current = requestAnimationFrame(() => {
      const rect = card.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      const mouseX = clientX - rect.left - width / 2;
      const mouseY = clientY - rect.top - height / 2;
      const maxTilt = 10;
      const rotateX = -(mouseY / (height / 2)) * maxTilt;
      const rotateY = (mouseX / (width / 2)) * maxTilt;

      setTiltStyle({
        transform: `perspective(600px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`,
        transition: "transform 0.05s linear",
      });
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (tiltFrameRef.current !== null) cancelAnimationFrame(tiltFrameRef.current);
    setTiltStyle({
      transform: "perspective(600px) rotateX(0deg) rotateY(0deg)",
      transition: "transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)",
    });
  }, []);

  useEffect(() => {
    return () => {
      if (tiltFrameRef.current !== null) cancelAnimationFrame(tiltFrameRef.current);
    };
  }, []);

  // 5. Rotating tips
  const tips = useMemo(() => [
    "AC Hack: Set your room AC to 24°C rather than 18°C. Each digit raised cuts home power load by up to 6%.",
    "Transit Swap: Shifting scooter trips to your city metro lines twice weekly reserves ₹850 in monthly fuel budget.",
    "BEE Star cooling: Upgrading old window AC units to Inverter 5-Star cuts peak coal energy output by 40%.",
    "PM-Surya Ghar Scheme: Connect rooftop solar panels to secure direct credits and reduce local utility bills.",
  ], []);

  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const [tipOpacity, setTipOpacity] = useState(1);

  useEffect(() => {
    const tipInterval = setInterval(() => {
      setTipOpacity(0);
      setTimeout(() => {
        setCurrentTipIndex((prev) => (prev + 1) % tips.length);
        setTipOpacity(1);
      }, 300);
    }, 3500);
    return () => clearInterval(tipInterval);
  }, [tips.length]);

  // Live calculation - useMemo
  const { totalMoneySaved, totalCarbonSaved, greenScoreIncrease, equivalentTrees } = useMemo(() => {
    const transportSavedCarbon = (transportRatio / 100) * 39;
    const transportSavedMoney = (transportRatio / 100) * 1500;

    const foodSavedCarbon = Math.max(0, (12 - orders) * 0.8);
    const foodSavedMoney = Math.max(0, (12 - orders) * 45);

    const acSavedCarbon = Math.max(0, (8 - acHours) * 24.6);
    const acSavedMoney = Math.max(0, (8 - acHours) * 225);

    const totalMoney = Math.round(transportSavedMoney + foodSavedMoney + acSavedMoney);
    const totalCarbon = Math.round(transportSavedCarbon + foodSavedCarbon + acSavedCarbon);
    const boost = Math.round((totalCarbon / 110) * 28);
    const trees = (totalCarbon / 1.6).toFixed(1);

    return {
      totalMoneySaved: totalMoney,
      totalCarbonSaved: totalCarbon,
      greenScoreIncrease: boost,
      equivalentTrees: trees,
    };
  }, [transportRatio, orders, acHours]);

  return (
    <div id="landing-container" className="space-y-20 py-6 md:py-10 premium-gradient">
      <div ref={heroWrapperRef} className="relative w-full overflow-hidden rounded-3xl">
        <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0" aria-hidden="true" />

        <div id="hero-layout" className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center max-w-6xl mx-auto py-8">
          <div id="hero-left" className="lg:col-span-7 space-y-6 text-left relative z-10 px-4 md:px-0">
            <div id="coach-badge-container">
              <span id="coach-badge" className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-green/10 text-brand-green text-xs font-semibold border border-brand-green/15 font-heading shadow-sm shadow-brand-green/5">
                <Sparkles className="w-3.5 h-3.5 text-brand-teal" aria-hidden="true" />
                Your Personal Sustainability Coach
              </span>
            </div>

            <h1 id="hero-title" className="text-4xl md:text-6xl font-heading font-extrabold tracking-tight text-white leading-[1.1]">
              Reduce Carbon.<br />
              Save Money.<br />
              <span className="text-brand-green">
                {typedText}
                <span className="inline-block w-[3px] h-[0.8em] bg-brand-green ml-1 animate-pulse" aria-hidden="true" />
              </span>
            </h1>

            <p id="hero-description" className="text-gray-300 text-base md:text-lg max-w-xl leading-relaxed">
              Discover how your daily travel, electricity use, food habits, and shopping choices impact both your carbon footprint and your monthly expenses.
            </p>

            <div
              id="rotating-tip-container"
              className="bg-white/5 border border-white/5 hover:border-brand-teal/20 rounded-xl px-4 py-3 flex items-start gap-3 max-w-xl text-xs transition-opacity duration-300 shadow-md shadow-black/10"
              style={{ opacity: tipOpacity }}
              aria-live="polite"
            >
              <div className="font-bold shrink-0 text-[9px] uppercase font-mono tracking-wider bg-brand-teal/10 text-brand-teal px-1.5 py-0.5 rounded mt-0.5">
                IDEA Swaps
              </div>
              <span className="text-gray-300 font-sans tracking-wide leading-relaxed font-semibold">
                {tips[currentTipIndex]}
              </span>
            </div>

            <div id="hero-actions" className="flex flex-col sm:flex-row gap-4 pt-2">
              <button
                id="btn-start-check"
                onClick={onStartQuiz}
                aria-label="Start the 60 second carbon check quiz"
                className="px-8 py-3.5 rounded-xl font-heading font-semibold bg-brand-green text-brand-bg hover:bg-brand-green/90 active:scale-[0.98] transition-all text-sm tracking-wide shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                Start 60-Second Carbon Check
                <ArrowRight className="w-4 h-4 text-brand-bg font-extrabold" aria-hidden="true" />
              </button>

              <button
                id="btn-try-simulator"
                onClick={() => onNavigate("simulator")}
                aria-label="Navigate to the carbon simulator"
                className="px-8 py-3.5 rounded-xl font-heading text-sm font-semibold border border-white/10 hover:border-brand-teal/30 hover:bg-brand-teal/5 active:scale-[0.98] transition-all text-gray-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                Try Carbon Simulator
              </button>
            </div>
          </div>

          <div id="hero-right" className="lg:col-span-5 relative z-10">
            <div
              id="dashboard-preview-card"
              ref={trackerCardRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              style={tiltStyle}
              aria-label="Dashboard metrics preview"
              className="glass-premium p-6 rounded-2xl border border-white/10 relative overflow-hidden space-y-6 select-none shadow-2xl transition-shadow hover:shadow-brand-green/10"
            >
              <div id="preview-header" className="flex justify-between items-center pb-2 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <div id="preview-dot" className="w-2.5 h-2.5 rounded-full bg-brand-green animate-pulse" aria-hidden="true" />
                  <span id="preview-label" className="text-[11px] font-mono tracking-widest text-brand-teal font-bold uppercase">Compass Live Tracker</span>
                </div>
                <span id="preview-user-badge" className="text-[11px] px-2.5 py-0.5 rounded-full bg-brand-teal/10 text-brand-teal border border-brand-teal/20 font-medium font-heading">Indian Lifestyle mix</span>
              </div>

              <div id="preview-grid" className="grid grid-cols-2 gap-4">
                <div id="panel-green-score" className="glass-card p-4 rounded-xl flex flex-col justify-between space-y-2 border border-white/5">
                  <span className="text-[11px] text-gray-400 font-medium">Green Score</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-space font-bold text-brand-green">{greenScoreCount}</span>
                    <span className="text-sm font-space text-gray-500 font-medium">/100</span>
                  </div>
                  <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden" aria-hidden="true">
                    <div className="bg-brand-green h-full rounded-full transition-all duration-300" style={{ width: `${greenScoreCount}%` }} />
                  </div>
                </div>

                <div id="panel-carbon-source" className="glass-card p-4 rounded-xl flex flex-col justify-between space-y-1.5 border border-white/5">
                  <span className="text-[11px] text-gray-400 font-medium">Biggest Carbon Source</span>
                  <div className="text-lg font-heading font-extrabold text-white">Transport</div>
                  <span className="text-[10px] text-brand-warning bg-brand-warning/10 border border-brand-warning/20 px-2 py-0.5 rounded-md self-start font-medium">Auto commute heavy</span>
                </div>

                <div id="panel-potential-savings" className="glass-card p-4 rounded-xl flex flex-col justify-between space-y-1 border border-white/5">
                  <span className="text-[11px] text-gray-400 font-medium">Potential Savings</span>
                  <div className="text-2xl font-space font-extrabold text-white text-emerald-400">₹{savingsCount.toLocaleString()}<span className="text-[11px] text-gray-400 font-normal">/mo</span></div>
                  <span className="text-[10px] text-gray-400 italic">By minor lifestyle swaps</span>
                </div>

                <div id="panel-reduction" className="glass-card p-4 rounded-xl flex flex-col justify-between space-y-1 border border-white/5">
                  <span className="text-[11px] text-gray-400 font-medium">Reduction Opty</span>
                  <div className="text-2xl font-space font-extrabold text-brand-teal">{reductionCount} <span className="text-sm font-medium">kg/mo</span></div>
                  <span className="text-[10px] text-brand-teal font-medium">≈ 12 young plant saplings</span>
                </div>
              </div>

              <div id="preview-action-banner" className="bg-brand-green/5 border border-brand-green/10 rounded-xl p-3 flex justify-between items-center text-xs">
                <span className="text-gray-300 font-medium">Discover your exact local metrics</span>
                <button
                  onClick={onStartQuiz}
                  aria-label="Analyze exact local metrics"
                  className="text-brand-green font-semibold flex items-center gap-1 hover:underline cursor-pointer"
                >
                  Analyze now
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="benefit-cards-section" className="space-y-8 max-w-6xl mx-auto">
        <div className="text-center space-y-2">
          <h2 className="text-2xl md:text-3xl font-heading font-bold text-white">A smarter approach to modern climate habits</h2>
          <p className="text-gray-400 text-sm max-w-lg mx-auto">No corporate carbon guilt or trading terminology. Just simple lifestyle physics.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-premium p-6 rounded-2xl border border-white/5 space-y-3 hover:translate-y-[-2px] transition-all">
            <div className="w-10 h-10 rounded-xl bg-brand-green/10 flex items-center justify-center text-brand-green">
              <Leaf className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-heading font-bold text-white">Know Your Impact</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Understand where your emissions come from based on detailed Indian consumption.
            </p>
          </div>

          <div className="glass-premium p-6 rounded-2xl border border-white/5 space-y-3 hover:translate-y-[-2px] transition-all">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
              <DollarSign className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-heading font-bold text-white">Save Money</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              See how eco-friendly options naturally reduce daily fuel costs and electricity bills.
            </p>
          </div>

          <div className="glass-premium p-6 rounded-2xl border border-white/5 space-y-3 hover:translate-y-[-2px] transition-all">
            <div className="w-10 h-10 rounded-xl bg-brand-teal/10 flex items-center justify-center text-brand-teal">
              <RefreshCw className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-heading font-bold text-white">Simulate Changes</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Tweak our interactive dials and test lifestyle choices before making committing swaps.
            </p>
          </div>

          <div className="glass-premium p-6 rounded-2xl border border-white/5 space-y-3 hover:translate-y-[-2px] transition-all">
            <div className="w-10 h-10 rounded-xl bg-indigo-400/10 flex items-center justify-center text-indigo-400">
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-heading font-bold text-white">Get AI Guidance</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Receive smart, bite-sized recommendations tailored explicitly for Indian contexts.
            </p>
          </div>
        </div>
      </div>

      <div id="featured-simulator-dock" className="glass-premium p-8 rounded-2xl max-w-6xl mx-auto border border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-green/5 blur-[80px] rounded-full -z-10" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-brand-teal/5 blur-[80px] rounded-full -z-10" />

        <div className="space-y-6">
          <div className="text-center md:text-left space-y-1.5">
            <span className="text-xs font-semibold tracking-wider text-brand-teal block font-heading uppercase">Interactive Playbook</span>
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-white">What If You Changed One Habit?</h2>
            <p className="text-gray-400 text-xs md:text-sm max-w-xl">
              Drag the sliders below to simulate a transition from heavy resource consumption to eco-conscious routines. Watch savings calculations update in real-time.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
            <div className="lg:col-span-7 space-y-6">
              <div className="glass-card p-5 rounded-xl border border-white/5 space-y-3">
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="landing-transport-slider" className="text-white">Transportation Preference</label>
                  <span className="text-brand-green font-space">{transportRatio}% Metro / Public</span>
                </div>
                <input
                  id="landing-transport-slider"
                  aria-label="Substitute car trips with active metro lines percent"
                  type="range"
                  min="0"
                  max="100"
                  step="10"
                  value={transportRatio}
                  onChange={(e) => setTransportRatio(Number(e.target.value))}
                  className="w-full h-1.5 bg-white/15 rounded-lg appearance-none cursor-pointer accent-brand-green"
                />
                <div className="flex justify-between text-[11px] text-gray-500 font-medium" aria-hidden="true">
                  <span>Pure Scooter/Car Commute</span>
                  <span>Daily train & metro active</span>
                </div>
              </div>

              <div className="glass-card p-5 rounded-xl border border-white/5 space-y-3">
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="landing-delivery-slider" className="text-white">Monthly Food Deliveries</label>
                  <span className="text-brand-orange-300 text-amber-500 font-space">{orders} Orders / month</span>
                </div>
                <input
                  id="landing-delivery-slider"
                  aria-label="Monthly online shipping and food delivery orders"
                  type="range"
                  min="0"
                  max="30"
                  step="1"
                  value={orders}
                  onChange={(e) => setOrders(Number(e.target.value))}
                  className="w-full h-1.5 bg-white/15 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <div className="flex justify-between text-[11px] text-gray-500 font-medium" aria-hidden="true">
                  <span>No Packaging Delivery</span>
                  <span>Continuous ordering (30/mo)</span>
                </div>
              </div>

              <div className="glass-card p-5 rounded-xl border border-white/5 space-y-3">
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="landing-ac-slider" className="text-white">Daily Air Conditioning Usage</label>
                  <span className="text-brand-teal font-space">{acHours} hrs / day</span>
                </div>
                <input
                  id="landing-ac-slider"
                  aria-label="Daily household AC usage runtime duration in hours"
                  type="range"
                  min="0"
                  max="24"
                  step="1"
                  value={acHours}
                  onChange={(e) => setAcHours(Number(e.target.value))}
                  className="w-full h-1.5 bg-white/15 rounded-lg appearance-none cursor-pointer accent-brand-teal"
                />
                <div className="flex justify-between text-[11px] text-gray-500 font-medium" aria-hidden="true">
                  <span>Zero climate draw</span>
                  <span>Continuous 24-hr cooling</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-center">
              <div className="bg-brand-card/75 border border-white/10 rounded-2xl p-6 space-y-6 shadow-xl relative">
                <h3 className="text-sm font-mono tracking-widest text-brand-teal uppercase font-bold text-center border-b border-white/5 pb-2">Estimated Monthly Impact</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3.5 bg-white/5 rounded-xl border border-white/5">
                    <span className="text-[10px] text-gray-400 block font-medium uppercase min-h-[14px]">Money Saved</span>
                    <span className="text-2xl font-space font-extrabold text-white">₹{totalMoneySaved}</span>
                    <span className="text-[9px] text-emerald-400 block font-medium">/ month saved</span>
                  </div>
                  <div className="text-center p-3.5 bg-white/5 rounded-xl border border-white/5">
                    <span className="text-[10px] text-gray-400 block font-medium uppercase min-h-[14px]">Carbon Saved</span>
                    <span className="text-2xl font-space font-extrabold text-brand-green">{totalCarbonSaved} kg</span>
                    <span className="text-[9px] text-brand-green block font-medium">CO2 offset / mo</span>
                  </div>
                  <div className="text-center p-3.5 bg-white/5 rounded-xl border border-white/5">
                    <span className="text-[10px] text-gray-400 block font-medium uppercase min-h-[14px]">Score Boost</span>
                    <span className="text-2xl font-space font-extrabold text-amber-500">+{greenScoreIncrease}</span>
                    <span className="text-[9px] text-amber-500 block font-medium">Points potential</span>
                  </div>
                  <div className="text-center p-3.5 bg-white/5 rounded-xl border border-white/5">
                    <span className="text-[10px] text-gray-400 block font-medium uppercase min-h-[14px]">Trees Saved</span>
                    <span className="text-2xl font-space font-extrabold text-brand-teal">{equivalentTrees}</span>
                    <span className="text-[9px] text-brand-teal block font-medium">Equivalent trees</span>
                  </div>
                </div>

                <div className="text-center">
                  <button
                    onClick={onStartQuiz}
                    className="w-full py-2.5 rounded-xl text-xs font-semibold bg-brand-teal text-brand-bg hover:bg-brand-teal/95 active:scale-[0.98] cursor-pointer transition-all uppercase"
                  >
                    Commit standard habits check
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
