/**
 * constants.ts
 * Single source of truth for all emission factors, defaults, and static data.
 * Import these values instead of hardcoding them in components.
 */

import { UserProfile, Mission, LeaderboardEntry } from "./types";

// ---------------------------------------------------------------------------
// Emission Factors
// ---------------------------------------------------------------------------

/** kg CO2e per km for each transport mode (Indian grid / fuel standards) */
export const TRANSPORT_EMISSION_FACTORS: Record<UserProfile["transportMode"], number> = {
  Petrol: 0.17,
  Diesel: 0.20,
  CNG: 0.11,
  Electric: 0.05,      // EV on Indian grid mix
  "Metro/Train": 0.02,
  None: 0,
};

/** Annual kg CO2e for each diet archetype */
export const DIET_EMISSION_KG: Record<UserProfile["dietType"], number> = {
  "High Paneer/Dairy": 1600,
  "Standard Indian": 1150,
  Vegetarian: 750,
  Vegan: 500,
  "Millet-focused": 380,
};

/** Watt draw (kW) for each AC category */
export const AC_DRAW_KW: Record<UserProfile["acUsage"], number> = {
  "Old/Window AC": 1.8,
  "Standard 3-Star": 1.3,
  "Inverter 5-Star": 0.8,
  "No AC": 0,
};

/** kg CO2e per delivery-frequency category (annual) */
export const DELIVERY_EMISSION_KG: Record<UserProfile["deliveryFreq"], number> = {
  Daily: 480,
  "Few times/week": 180,
  Rarely: 50,
  Never: 0,
};

/** kg CO2e per shopping-frequency category (annual) */
export const SHOPPING_EMISSION_KG: Record<UserProfile["shoppingFreq"], number> = {
  Daily: 320,
  Weekly: 120,
  Monthly: 40,
  Rarely: 10,
};

/** INR cost per km for each transport mode */
export const TRANSPORT_COST_PER_KM: Record<UserProfile["transportMode"], number> = {
  Petrol: 6.8,
  Diesel: 6.0,
  CNG: 4.2,
  Electric: 1.2,
  "Metro/Train": 1.5,
  None: 0,
};

/** Metro/train cost per km (INR) */
export const METRO_COST_PER_KM = 1.5;

/** Active AC days per year (8 warm months in India ≈ 240 days) */
export const AC_ACTIVE_DAYS = 240;

/** Indian grid carbon intensity (kg CO2e per kWh) */
export const GRID_INTENSITY_KG_PER_KWH = 0.82;

/** Average household electricity cost (INR per kWh) */
export const ELECTRICITY_COST_INR_PER_KWH = 7;

/** kg CO2e per 14.2 kg LPG cylinder (combustion + upstream) */
export const LPG_KG_CO2_PER_CYLINDER = 49;

/** kg CO2 absorbed per tree per year */
export const TREE_CO2_ABSORPTION_KG = 20;

/** Annual kWh generated per kW of rooftop solar in India */
export const SOLAR_KWH_PER_KW = 1400;

/** Indian national average annual footprint (kg CO2e) */
export const INDIAN_AVG_ANNUAL_KG = 1900;

// ---------------------------------------------------------------------------
// Time & Frequency Constants
// ---------------------------------------------------------------------------

/** Weeks per year */
export const WEEKS_PER_YEAR = 52;

/** Months per year */
export const MONTHS_PER_YEAR = 12;

/** Default carbon footprint baseline (kg CO2e/year) - used for reduction calculations */
export const DEFAULT_BASELINE_FOOTPRINT = 2145;

/** Initial karma points for new users */
export const INITIAL_KARMA_POINTS = 100;

/** Karma points awarded for completing quiz assessment */
export const QUIZ_COMPLETION_KARMA = 50;

// ---------------------------------------------------------------------------
// UI & Animation Constants
// ---------------------------------------------------------------------------

/** Default animation duration (milliseconds) */
export const ANIMATION_DURATION_MS = 200;

/** Motion animation duration for page transitions (seconds) */
export const PAGE_TRANSITION_DURATION = 0.2;

/** Motion animation duration for component mounts (seconds) */
export const COMPONENT_MOUNT_DURATION = 0.15;

/** Default mobile menu transition delay (milliseconds) */
export const MOBILE_MENU_TRANSITION_MS = 150;

// ---------------------------------------------------------------------------
// Particle Animation Constants
// ---------------------------------------------------------------------------

/** Number of particles in landing view canvas animation */
export const LANDING_PARTICLE_COUNT = 60;

/** Number of particles in background particles CSS animation */
export const BACKGROUND_PARTICLE_COUNT = 20;

/** Default particle radius range (min) */
export const PARTICLE_RADIUS_MIN = 1.5;

/** Default particle radius range (max) */
export const PARTICLE_RADIUS_MAX = 3;

/** Compass logo rotation speed (seconds) */
export const COMPASS_SPIN_DURATION = "60s";

// ---------------------------------------------------------------------------
// Layout & Sizing Constants
// ---------------------------------------------------------------------------

/** Maximum content width (Tailwind: max-w-7xl equivalent in pixels) */
export const MAX_CONTENT_WIDTH = 1280;

/** Standard border radius for rounded elements (Tailwind: rounded-lg) */
export const BORDER_RADIUS_LG = "8px";

/** Premium border radius for larger elements (Tailwind: rounded-2xl) */
export const BORDER_RADIUS_2XL = "16px";

/** Extra large border radius for large elements (Tailwind: rounded-3xl) */
export const BORDER_RADIUS_3XL = "24px";

// ---------------------------------------------------------------------------
// Color & Styling Constants
// ---------------------------------------------------------------------------

/** Brand primary green color */
export const COLOR_BRAND_GREEN = "#22C55E";

/** Brand teal accent color */
export const COLOR_BRAND_TEAL = "#14B8A6";

/** Brand background color (very dark blue) */
export const COLOR_BRAND_BG = "#07111F";

/** Brand card background color */
export const COLOR_BRAND_CARD = "#0F172A";

// ---------------------------------------------------------------------------
// Default User Profile
// ---------------------------------------------------------------------------

export const DEFAULT_USER_PROFILE: UserProfile = {
  carbonFootprint: 2145,
  transportMode: "Petrol",
  transportDistance: 70,
  dietType: "Standard Indian",
  acUsage: "Standard 3-Star",
  acHours: 6,
  deliveryFreq: "Few times/week",
  electricityBill: 4500,
  lpgMonths: 2,
  shoppingFreq: "Weekly",
};

// ---------------------------------------------------------------------------
// Default Missions Data
// ---------------------------------------------------------------------------

export const DEFAULT_MISSIONS: Mission[] = [
  {
    id: "millet-swap",
    title: "The Millet Swap",
    description:
      "Replace 3 heavy rice/wheat meals this week with indigenous dryland millets (Bajra, Ragi, or Jowar). Benefits local dryland farming.",
    emissionReduction: 4.5,
    difficulty: "low",
    points: 50,
    category: "Diet",
    isActive: false,
    isCompleted: false,
  },
  {
    id: "ac-offpeak",
    title: "Eco Night AC Timer",
    description:
      "Set your AC auto-shutoff timer 2 hours early during sleeping cycles to utilize standard ceiling-fan cooling as temperature drops.",
    emissionReduction: 12.8,
    difficulty: "medium",
    points: 100,
    category: "Energy",
    isActive: false,
    isCompleted: false,
  },
  {
    id: "local-commute",
    title: "Local Metro Alternate",
    description:
      "Substitute a standard 15km single scooter/car run with your metropolitan local rail network or metro lines this week.",
    emissionReduction: 7.2,
    difficulty: "medium",
    points: 75,
    category: "Transport",
    isActive: false,
    isCompleted: false,
  },
  {
    id: "no-express-swiggy",
    title: "Option for Green Swiggy/Zomato",
    description:
      "Opt out of priority express cooking deliveries to allow consolidated solar delivery couriers to drop multiple orders in one run.",
    emissionReduction: 1.8,
    difficulty: "low",
    points: 40,
    category: "Deliveries",
    isActive: false,
    isCompleted: false,
  },
];

// ---------------------------------------------------------------------------
// Default Leaderboard Data
// ---------------------------------------------------------------------------

export const DEFAULT_LEADERBOARD: LeaderboardEntry[] = [
  {
    rank: 1,
    name: "Pranav Deshmukh",
    city: "Bangalore",
    reduction: 640,
    points: 520,
    badge: "☀️ Solar Emperor",
  },
  {
    rank: 2,
    name: "Arpita Sen",
    city: "Kolkata",
    reduction: 490,
    points: 380,
    badge: "🌾 Millet Queen",
  },
  {
    rank: 3,
    name: "Suresh Pillai",
    city: "Kochi",
    reduction: 380,
    points: 290,
    badge: "🚇 Train Champ",
  },
  {
    rank: 4,
    name: "Neha Bhat",
    city: "Mumbai",
    reduction: 310,
    points: 240,
    badge: "🚲 Cycle Ranger",
  },
];


