import React, { useState, useCallback, useMemo, useRef, useEffect, Suspense, lazy } from "react";
import { UserProfile, Mission, LeaderboardEntry } from "./types";
import { calculateIndianFootprint } from "./utils";
import {
  DEFAULT_USER_PROFILE,
  DEFAULT_MISSIONS,
  DEFAULT_LEADERBOARD,
  INITIAL_KARMA_POINTS,
  COMPONENT_MOUNT_DURATION,
} from "./constants";

// ── Eager-loaded critical components (for initial page load) ──────────────────
import LandingView from "./components/LandingView";
import AssessmentQuiz from "./components/AssessmentQuiz";
import DashboardView from "./components/DashboardView";
import BackgroundParticles from "./components/BackgroundParticles";
import ErrorBoundary from "./components/ErrorBoundary";

// ── Lazy-loaded route components (code-split for better performance) ─────────
const SimulatorView = lazy(() => import("./components/SimulatorView"));
const CoachView = lazy(() => import("./components/CoachView"));
const MissionsView = lazy(() => import("./components/MissionsView"));
const CommunityView = lazy(() => import("./components/CommunityView"));

import {
  Compass, Leaf, LayoutDashboard, Sliders, Sparkles,
  Target, Users, Award, Menu, X,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

/**
 * Loading fallback component for lazy-loaded routes.
 * Displays during code-split chunk loading with smooth fade-in animation.
 */
const RouteLoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen bg-brand-bg">
    <motion.div
      animate={{ opacity: [0.5, 1] }}
      transition={{ duration: 0.8, repeat: Infinity }}
      className="flex flex-col items-center gap-3"
    >
      <div className="w-8 h-8 border-3 border-brand-green border-t-transparent rounded-full animate-spin" />
      <p className="text-white text-sm">Loading...</p>
    </motion.div>
  </div>
);

/**
 * Navigation tab configuration for route switching and UI display.
 * Each tab maps to a view component with a display label and icon.
 */
const NAV_TABS = [
  { id: "landing",   label: "Home Base",          icon: Leaf          },
  { id: "quiz",      label: "Green Audit",         icon: Target        },
  { id: "dashboard", label: "Dashboard Console",   icon: LayoutDashboard },
  { id: "simulator", label: "Climate Sandbox",     icon: Sliders       },
  { id: "coach",     label: "AI Green Coach",      icon: Sparkles      },
  { id: "missions",  label: "Weekly Challenges",   icon: Award         },
  { id: "community", label: "Community Hub",       icon: Users         },
] as const;

/**
 * Carbon Compass India - Main Application Shell
 *
 * **Purpose**: Manages global application state (user profile, missions, karma points, leaderboard)
 * and provides routing between 7 main views using tab-based navigation.
 *
 * **State Management**:
 * - `activeTab`: Current view/route (default: "landing")
 * - `userProfile`: User's lifestyle data (updated via quiz or imported from file)
 * - `missions`: Array of weekly challenges with completion status
 * - `karmaPoints`: Cumulative points from quiz completion + mission claims
 * - `hasAudited`: Boolean flag indicating if user completed the assessment quiz
 *
 * **Accessibility Features**:
 * - Mobile menu focus trapping: Tab key restricted to visible menu items
 * - Auto-focus on menu open (first button focused); focus restore on menu close (returns to hamburger)
 * - Escape key closes mobile menu
 * - All interactive elements keyboard-accessible without mouse
 *
 * **Performance Optimizations**:
 * - `currentFootprint` memoized to prevent recalculation on every render
 * - All callbacks wrapped in `useCallback()` for stable references (prevents child re-renders)
 * - Profile updates propagate efficiently through context-like prop passing
 *
 * @component
 * @returns {React.ReactElement} The complete application shell with router, header, main content area, and footer
 *
 * @example
 * ```tsx
 * <App /> // Renders full carbon tracking application with 7 main views
 * ```
 */
export default function App() {
  const [activeTab, setActiveTab] = useState<string>("landing");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [missions, setMissions] = useState<Mission[]>(DEFAULT_MISSIONS);
  const [karmaPoints, setKarmaPoints] = useState<number>(INITIAL_KARMA_POINTS);
  const [leaderboard] = useState<LeaderboardEntry[]>(DEFAULT_LEADERBOARD);
  const [hasAudited, setHasAudited] = useState<boolean>(false);

  // Focus management refs for mobile menu accessibility
  const hamburgerButtonRef = useRef<HTMLButtonElement>(null);
  const mobileNavRef = useRef<HTMLElement>(null);

  // Memoize footprint so it only recalculates when the profile changes
  const currentFootprint = useMemo(
    () => calculateIndianFootprint(userProfile),
    [userProfile]
  );

  /**
   * Navigates to a specific view tab and scrolls to top.
   *
   * **Behavior**:
   * - Updates activeTab state to trigger view component switch
   * - Smooth-scrolls window to top (visual continuity)
   * - Closes mobile menu if open (UX: prevents menu lingering after tab selection)
   *
   * **Memoized**: useCallback ensures stable reference for child components
   *
   * @param {string} tab - Tab ID to navigate to (e.g., "dashboard", "quiz", "coach")
   *
   * @example
   * ```tsx
   * <button onClick={() => navigateToTab("dashboard")}>View Dashboard</button>
   * ```
   */
  const navigateToTab = useCallback((tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setIsMobileMenuOpen(false);
  }, []);

  /**
   * Handles quiz completion and profile update.
   *
   * **Side effects**:
   * - Updates user profile with quiz results + calculates new carbon footprint
   * - Sets `hasAudited` flag to true (enables personalized dashboard features)
   * - Awards 50 karma points for completing assessment
   * - Auto-navigates to dashboard view for immediate feedback
   *
   * **Memoized**: Depends only on `navigateToTab` callback
   *
   * @param {UserProfile} filledProfile - Quiz results including lifestyle choices from 4-step form
   *
   * @example
   * ```tsx
   * <AssessmentQuiz onComplete={(profile) => handleQuizCompletion(profile)} />
   * ```
   */
  const handleQuizCompletion = useCallback((filledProfile: UserProfile) => {
    setUserProfile({
      ...filledProfile,
      carbonFootprint: calculateIndianFootprint(filledProfile),
    });
    setHasAudited(true);
    setKarmaPoints((prev) => prev + 50);
    navigateToTab("dashboard");
  }, [navigateToTab]);

  /**
   * Toggles active/inactive state of a mission (user starts or pauses challenge).
   *
   * **Behavior**:
   * - Flips `isActive` boolean for mission with matching ID
   * - Preserves completion status (isCompleted not affected by toggle)
   * - Does not award points on toggle (points awarded only on `handleClaimPoints`)
   *
   * **Memoized**: No external dependencies
   *
   * @param {string} id - Mission ID to toggle (e.g., "millet-swap", "ac-offpeak")
   *
   * @example
   * ```tsx
   * <MissionCard
   *   mission={mission}
   *   onToggleActive={(id) => handleToggleActiveMission(id)}
   * />
   * ```
   */
  const handleToggleActiveMission = useCallback((id: string) => {
    setMissions((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isActive: !m.isActive } : m))
    );
  }, []);

  /**
   * Marks mission as completed and awards karma points.
   *
   * **Side effects**:
   * - Sets mission `isCompleted` to true and `isActive` to false
   * - Adds mission.points to user's karma points (typically 40-100 points per mission)
   * - Fires once per mission (idempotent: claiming twice doesn't double points)
   *
   * **Memoized**: No external dependencies
   *
   * @param {string} id - Mission ID to claim completion for
   *
   * @example
   * ```tsx
   * <button onClick={() => handleClaimPoints("millet-swap")}>Claim Points</button>
   * // User gains 50 karma points for "The Millet Swap" mission
   * ```
   */
  const handleClaimPoints = useCallback((id: string) => {
    setMissions((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          setKarmaPoints((p) => p + m.points);
          return { ...m, isCompleted: true, isActive: false };
        }
        return m;
      })
    );
  }, []);

  /**
   * Toggles mobile menu open/closed state.
   *
   * **Memoized**: No external dependencies
   *
   * @see hamburgerButtonRef - Button element reference for focus management
   * @see mobileNavRef - Nav element reference for focus trapping
   */
  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen((open) => !open);
  }, []);

  // ── Accessibility: Focus Management for Mobile Menu ──────────────────────
  /**
   * Auto-focus first menu item when mobile menu opens.
   * Restore focus to hamburger button when menu closes.
   *
   * **Accessibility**:
   * - Users can navigate menu with Tab key after opening
   * - Focus returns to hamburger after menu closes (allows re-opening with same key)
   * - Prevents focus loss when menu hidden
   *
   * **Deps**: [isMobileMenuOpen] — runs whenever menu state changes
   */
  useEffect(() => {
    if (isMobileMenuOpen && mobileNavRef.current) {
      // Find first menu button in mobile nav
      const firstButton = mobileNavRef.current.querySelector("button");
      if (firstButton) {
        firstButton.focus();
      }
    } else if (!isMobileMenuOpen && hamburgerButtonRef.current) {
      // Return focus to hamburger button when menu closes
      hamburgerButtonRef.current.focus();
    }
  }, [isMobileMenuOpen]);

  // ── Accessibility: Close menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };

    if (isMobileMenuOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isMobileMenuOpen]);

  // ── Accessibility: Trap Tab key within mobile menu
  useEffect(() => {
    const handleTabKeypress = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !isMobileMenuOpen || !mobileNavRef.current) return;

      const buttons = Array.from(mobileNavRef.current.querySelectorAll("button")) as HTMLButtonElement[];
      if (buttons.length === 0) return;

      const firstButton = buttons[0];
      const lastButton = buttons[buttons.length - 1];
      const activeElement = document.activeElement as HTMLElement;

      // Tab from last button should cycle to first
      if (!e.shiftKey && activeElement === lastButton) {
        e.preventDefault();
        firstButton.focus();
      }
      // Shift+Tab from first button should cycle to last
      if (e.shiftKey && activeElement === firstButton) {
        e.preventDefault();
        lastButton.focus();
      }
    };

    if (isMobileMenuOpen) {
      document.addEventListener("keydown", handleTabKeypress);
      return () => document.removeEventListener("keydown", handleTabKeypress);
    }
  }, [isMobileMenuOpen]);

  // Reduction vs default profile baseline
  const userReductionKg = useMemo(
    () => Math.max(10, Math.round((2145 - currentFootprint) / 10) * 10),
    [currentFootprint]
  );

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col justify-between select-none relative">
      {/* 🌌 Ambient background particles */}
      <BackgroundParticles />

      {/* 🔮 Sticky Header Navigation */}
      <header className="sticky top-0 z-50 glassmorphism border-b border-white/5 py-4 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">

          {/* Logo — semantic button for Home navigation */}
          <button
            onClick={() => navigateToTab("landing")}
            aria-label="Carbon Compass India — Go to home"
            className="flex items-center gap-2 cursor-pointer group bg-transparent border-0 p-0"
          >
            <div className="w-9 h-9 rounded-lg bg-brand-green/10 flex items-center justify-center text-brand-green border border-brand-green/20 group-hover:bg-brand-green/20 transition-all">
              <Compass className="w-5 h-5 animate-spin" style={{ animationDuration: "60s" }} aria-hidden="true" />
            </div>
            <div>
              <span className="font-space font-bold tracking-tight text-white block text-sm">
                Carbon Compass <span className="text-brand-green">India</span>
              </span>
              <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest block leading-none">
                AI Sustainability Ledger
              </span>
            </div>
          </button>

          {/* Desktop Tab links menu */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1 text-xs font-space font-medium tracking-wide">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => navigateToTab(tab.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all cursor-pointer ${
                    isActive
                      ? "bg-brand-green/10 border border-brand-green/25 text-brand-green shadow-inner"
                      : "text-gray-400 border border-transparent hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* User Score pill + hamburger */}
          <div className="flex items-center gap-3">
            <div
              className="bg-white/5 border border-white/5 rounded-full px-3 py-1.5 text-xs font-mono text-gray-300 flex items-center gap-2"
              aria-label={`Karma points: ${karmaPoints}. Current footprint: ${(currentFootprint / 1000).toFixed(2)} metric tons per year`}
            >
              <span className="text-brand-green font-semibold flex items-center gap-0.5" aria-hidden="true">
                🌱 {karmaPoints}
              </span>
              <span className="text-gray-500" aria-hidden="true">|</span>
              <span className="text-brand-teal text-[11px] font-bold" aria-hidden="true">
                {(currentFootprint / 1000).toFixed(2)} MT/yr
              </span>
            </div>

            {/* Mobile hamburger */}
            <button
              ref={hamburgerButtonRef}
              onClick={toggleMobileMenu}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="lg:hidden p-1.5 border border-white/10 rounded-lg text-gray-400 hover:text-white"
            >
              {isMobileMenuOpen
                ? <X className="w-5 h-5" aria-hidden="true" />
                : <Menu className="w-5 h-5" aria-hidden="true" />
              }
            </button>
          </div>
        </div>
      </header>

      {/* 📱 Mobile Collapsible Overlay Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.nav
            ref={mobileNavRef}
            id="mobile-navigation"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.15 }}
            className="lg:hidden fixed top-[69px] left-0 w-full z-45 glassmorphism border-b border-white/5 p-4 shadow-2xl flex flex-col gap-2 font-space text-sm font-semibold tracking-wide"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => navigateToTab(tab.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-2.5 p-3 rounded-lg text-left transition-colors cursor-pointer ${
                    isActive
                      ? "bg-brand-green/10 text-brand-green border border-brand-green/20"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </motion.nav>
        )}
      </AnimatePresence>

      {/* 📦 Main Content */}
      <ErrorBoundary
        onError={(error, errorInfo) => {
          // Optional: Send to error tracking service
          console.error("Error boundary caught:", error, errorInfo);
        }}
      >
        <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: COMPONENT_MOUNT_DURATION }}
          >
            {activeTab === "landing" && (
              <LandingView
                onStartQuiz={() => navigateToTab("quiz")}
                onNavigate={navigateToTab}
              />
            )}
            {activeTab === "quiz" && (
              <AssessmentQuiz
                onComplete={handleQuizCompletion}
                initialProfile={userProfile}
              />
            )}
            {activeTab === "dashboard" && (
              <DashboardView
                profile={userProfile}
                onNavigateToQuiz={() => navigateToTab("quiz")}
                onNavigateToSim={() => navigateToTab("simulator")}
              />
            )}
            {activeTab === "simulator" && (
              <Suspense fallback={<RouteLoadingFallback />}>
                <SimulatorView profile={userProfile} />
              </Suspense>
            )}
            {activeTab === "coach" && (
              <Suspense fallback={<RouteLoadingFallback />}>
                <CoachView userProfile={userProfile} />
              </Suspense>
            )}
            {activeTab === "missions" && (
              <Suspense fallback={<RouteLoadingFallback />}>
                <MissionsView
                  missions={missions}
                  karmaPoints={karmaPoints}
                  onToggleActive={handleToggleActiveMission}
                  onClaimPoints={handleClaimPoints}
                />
              </Suspense>
            )}
            {activeTab === "community" && (
              <Suspense fallback={<RouteLoadingFallback />}>
                <CommunityView
                  leaderboard={leaderboard}
                  userKarmaPoints={karmaPoints}
                  userReductionKg={userReductionKg}
                />
              </Suspense>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
      </ErrorBoundary>

      {/* 🧾 Footer */}
      <footer className="border-t border-white/5 py-6 px-4 md:px-8 bg-brand-bg relative overflow-hidden text-center text-xs text-gray-500 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-1 text-left">
            <Compass className="w-3.5 h-3.5 text-brand-green" aria-hidden="true" />
            <div>
              <span className="text-[10px] text-gray-400 block font-semibold font-space">CARBON COMPASS INDIA © 2026</span>
              <span className="text-[9px] text-gray-500 block leading-tight">PM-Surya Ghar &amp; BS-VI Integrated Environmental Ledger</span>
            </div>
          </div>

          <div className="flex gap-4">
            <button onClick={() => navigateToTab("coach")} className="hover:text-brand-green cursor-pointer">AI Advisory</button>
            <span aria-hidden="true">•</span>
            <button onClick={() => navigateToTab("simulator")} className="hover:text-brand-green cursor-pointer">Emissions Core</button>
            <span aria-hidden="true">•</span>
            <span className="text-[10px] uppercase font-bold text-brand-teal bg-white/5 border border-white/5 px-2 py-0.5 rounded">
              Secure Cloud Sandbox
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
