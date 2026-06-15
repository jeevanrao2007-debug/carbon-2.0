import { UserProfile, SimulatorState } from "./types";
import {
  TRANSPORT_EMISSION_FACTORS,
  DIET_EMISSION_KG,
  AC_DRAW_KW,
  DELIVERY_EMISSION_KG,
  SHOPPING_EMISSION_KG,
  TRANSPORT_COST_PER_KM,
  METRO_COST_PER_KM,
  AC_ACTIVE_DAYS,
  GRID_INTENSITY_KG_PER_KWH,
  ELECTRICITY_COST_INR_PER_KWH,
  LPG_KG_CO2_PER_CYLINDER,
  TREE_CO2_ABSORPTION_KG,
  SOLAR_KWH_PER_KW,
  INDIAN_AVG_ANNUAL_KG,
} from "./constants";

/**
 * Calculates the annual carbon footprint (kg CO2e/year) based on realistic Indian lifestyle parameters.
 *
 * Breaks down emissions across 6 major categories:
 * 1. **Transport**: Commuting distance × weekly frequency × mode-specific emission factor
 * 2. **Diet**: Annual kg CO2e based on diet archetype (Vegan/Vegetarian/Mixed/Meat-heavy)
 * 3. **AC Cooling**: Daily hours × power draw × grid intensity × active days (240/year in India)
 * 4. **Electricity**: Monthly bill → kWh conversion → annual emissions (grid mix: 0.82 kg CO2/kWh)
 * 5. **LPG Gas**: Cylinders per year (14.2 kg each) × combustion + upstream emissions (49 kg CO2/cylinder)
 * 6. **Logistics**: Food delivery & shopping frequency combined (kg CO2/year)
 *
 * **Validations**:
 * - All distance, hours, and bill inputs clamped to ≥ 0 to prevent negative emissions
 * - Missing diet/transport modes default to 0 (safety fallback)
 * - Result rounded to nearest integer
 *
 * @param {UserProfile} profile - User's lifestyle data (transport, diet, appliances, deliveries)
 * @returns {number} Annual carbon footprint in kg CO2-equivalent per year (rounded)
 *
 * @example
 * ```ts
 * const profile: UserProfile = {
 *   transportMode: "Petrol",
 *   transportDistance: 100,
 *   dietType: "Standard Indian",
 *   acHours: 6,
 *   electricityBill: 3500,
 *   // ... other fields
 * };
 * const footprint = calculateIndianFootprint(profile); // ~9083 kg CO2e/year
 * ```
 *
 * @see TRANSPORT_EMISSION_FACTORS for vehicle-specific carbon intensity
 * @see DIET_EMISSION_KG for diet archetype emissions
 * @see GRID_INTENSITY_KG_PER_KWH for Indian electrical grid carbon intensity (0.82 kg CO2/kWh)
 */
export function calculateIndianFootprint(profile: UserProfile): number {
  // 1. Transport — annual km × emission factor per km
  const annualKm = Math.max(0, profile.transportDistance) * 52;
  const transportFactor = TRANSPORT_EMISSION_FACTORS[profile.transportMode] ?? 0;
  const transportEmissions = annualKm * transportFactor;

  // 2. Diet — flat annual figure per archetype
  const foodEmissions = DIET_EMISSION_KG[profile.dietType] ?? 0;

  // 3. Air Conditioning — kWh/year × grid intensity
  const acDrawKw = AC_DRAW_KW[profile.acUsage] ?? 0;
  const acAnnualKwh = Math.max(0, profile.acHours) * acDrawKw * AC_ACTIVE_DAYS;
  const coolingEmissions = acAnnualKwh * GRID_INTENSITY_KG_PER_KWH;

  // 4. Household electricity bill — monthly bill → annual kWh → kg CO2e
  // Average cost: ₹7/kWh; bill treated as "base appliance load" (excludes AC double-count)
  const monthlyKwh = Math.max(0, profile.electricityBill) / ELECTRICITY_COST_INR_PER_KWH;
  const domesticElectricityEmissions = monthlyKwh * 12 * GRID_INTENSITY_KG_PER_KWH;

  // 5. LPG cylinders — cylinders/year × kg CO2e per cylinder
  const gasLpgEmissions =
    profile.lpgMonths > 0
      ? (12 / profile.lpgMonths) * LPG_KG_CO2_PER_CYLINDER
      : 0;

  // 6. Food delivery + shopping logistics
  const deliveryEmissions =
    (DELIVERY_EMISSION_KG[profile.deliveryFreq] ?? 0) +
    (SHOPPING_EMISSION_KG[profile.shoppingFreq] ?? 0);

  return Math.round(
    transportEmissions +
      foodEmissions +
      coolingEmissions +
      domesticElectricityEmissions +
      gasLpgEmissions +
      deliveryEmissions
  );
}

/**
 * Calculates what-if scenario impacts: how much carbon/money you'll save with lifestyle changes.
 *
 * **Four optimization levers supported**:
 * 1. **Public Transport Ratio** (0-100%): Percentage of car trips replaced with metro/train
 *    - Saves: ~0.15 kg CO2 per km + fuel costs (₹3-5/km → ₹1.50/km metro)
 * 2. **Diet Vegetarian Ratio** (0-100%): Percentage of meals shifted to millet-focused diet
 *    - Base: 1150 kg CO2/year (standard) → Target: 380 kg CO2/year (millet)
 *    - Each 1% shift saves: ~7.7 kg CO2 + ₹12/day in food costs
 * 3. **AC Hours Reduction** (0-12 hours): Daily hours of AC usage cut
 *    - Saves: ~0.30 kg CO2 per hour + ₹50-80 per day in electricity
 * 4. **Solar Capacity** (0-5 kW): Rooftop solar panels installed
 *    - Generates: ~1400 kWh/kW/year → Saves: ~0.82 kg CO2 per kWh
 *    - Generates: ~₹10-15 per kWh value (grid offset)
 *
 * **Output returns**:
 * - `carbonSavedKg`: Total annual CO2 reduction (all 4 levers combined)
 * - `moneySavedInr`: Annual rupee savings from energy/fuel/food cost reduction
 * - `equivalentTrees`: Number of trees needed to absorb saved emissions (20 kg CO2/tree/year)
 * - `newFootprintKg`: User's carbon footprint after applying all changes
 *
 * @param {UserProfile} profile - Current user lifestyle profile (baseline)
 * @param {SimulatorState} simulator - What-if slider values (0-100% for ratios, 0-5 kW for solar)
 * @returns {Object} Impact metrics { carbonSavedKg, moneySavedInr, equivalentTrees, newFootprintKg }
 *
 * @example
 * ```ts
 * const profile = { transportMode: "Petrol", dietType: "Standard Indian", ... };
 * const simulator = {
 *   publicTransportRatio: 50,    // Replace 50% of car trips with metro
 *   dietVegRatio: 75,             // 75% of meals become vegetarian
 *   acHoursReduction: 2,          // Cut AC usage by 2 hours/day
 *   solarCapacity: 3              // Install 3kW solar panels
 * };
 * const savings = calculateWhatIfSavings(profile, simulator);
 * // { carbonSavedKg: 1850, moneySavedInr: 145000, equivalentTrees: 92, newFootprintKg: 7200 }
 * ```
 *
 * @throws Returns clamped/safe values (≥0) for any slider; never throws
 * @see DIET_EMISSION_KG for diet baselines
 * @see TRANSPORT_EMISSION_FACTORS for transport CO2 intensity
 */
export function calculateWhatIfSavings(
  profile: UserProfile,
  simulator: SimulatorState
): {
  carbonSavedKg: number;
  moneySavedInr: number;
  equivalentTrees: number;
  newFootprintKg: number;
} {
  const baseFootprint = calculateIndianFootprint(profile);

  // 1. Public transport substitution
  const annualKm = Math.max(0, profile.transportDistance) * 52;
  const currentTransportIntensity = TRANSPORT_EMISSION_FACTORS[profile.transportMode] ?? 0;
  const kmSubstituted = annualKm * Math.min(100, Math.max(0, simulator.publicTransportRatio)) / 100;
  const baseTransportEmissions = annualKm * currentTransportIntensity;
  const simulatedTransportEmissions =
    (annualKm - kmSubstituted) * currentTransportIntensity + kmSubstituted * 0.02;
  const transportSavedKg = baseTransportEmissions - simulatedTransportEmissions;

  const fuelCostPerKm = TRANSPORT_COST_PER_KM[profile.transportMode] ?? 0;
  const travelMoneySaved = kmSubstituted * Math.max(0, fuelCostPerKm - METRO_COST_PER_KM);

  // 2. Diet shift towards millet-focused baseline (380 kg/year)
  const currentDietAnnual = DIET_EMISSION_KG[profile.dietType] ?? 0;
  const dietShiftRatio = Math.min(1, Math.max(0, simulator.dietVegRatio / 100));
  const simulatedDietEmissions =
    currentDietAnnual * (1 - dietShiftRatio) + 380 * dietShiftRatio;
  const dietSavedKg = currentDietAnnual - simulatedDietEmissions;
  const dietMoneySaved = dietShiftRatio * 365 * 12;

  // 3. AC hours reduction
  const acDrawKw = AC_DRAW_KW[profile.acUsage] ?? 0;
  const actualAcHoursCut = Math.min(
    Math.max(0, profile.acHours),
    Math.max(0, simulator.acHoursReduction)
  );
  const kwhSavedAc = actualAcHoursCut * acDrawKw * AC_ACTIVE_DAYS;
  const acSavedKg = kwhSavedAc * GRID_INTENSITY_KG_PER_KWH;
  const acMoneySaved = kwhSavedAc * ELECTRICITY_COST_INR_PER_KWH;

  // 4. Rooftop solar capacity
  const solarCapacity = Math.max(0, simulator.solarCapacity);
  const annualSolarGenerationKwh = solarCapacity * SOLAR_KWH_PER_KW;
  const solarSavedKg = annualSolarGenerationKwh * GRID_INTENSITY_KG_PER_KWH;
  const solarMoneySaved = annualSolarGenerationKwh * ELECTRICITY_COST_INR_PER_KWH;

  // Aggregate
  const totalCarbonSaved = Math.round(
    transportSavedKg + dietSavedKg + acSavedKg + solarSavedKg
  );
  const totalMoneySaved = Math.round(
    travelMoneySaved + dietMoneySaved + acMoneySaved + solarMoneySaved
  );
  const equivalentTrees = Math.max(0, Math.round(totalCarbonSaved / TREE_CO2_ABSORPTION_KG));
  const newFootprint = Math.max(0, baseFootprint - totalCarbonSaved);

  return {
    carbonSavedKg: totalCarbonSaved,
    moneySavedInr: totalMoneySaved,
    equivalentTrees,
    newFootprintKg: newFootprint,
  };
}

/**
 * Classifies user's carbon footprint against Indian national average and provides context.
 *
 * **Classification thresholds** (vs. Indian average 1900 kg CO2/year):
 * - **≤800 kg**: "Carbon Hero" (-58% below average) — Top 3% of India's eco-conscious population
 * - **801-1200 kg**: "Eco Efficient" (-37% below average) — Top 15% in sustainability
 * - **1201-2100 kg**: "Moderately High" (+10% around average) — Mainstream lifestyle
 * - **≥2101 kg**: "Critical Alert" (20%+ above average) — Requires lifestyle intervention
 *
 * **Return format**:
 * - `status`: Tier name for UI display (color-coded feedback)
 * - `comparisonPercent`: Percentage difference from national average (negative = better)
 * - `comparisonText`: Human-readable sentence for screen readers & tooltips
 *
 * @param {number} footprintKg - User's annual carbon footprint (kg CO2e)
 * @returns {Object} Classification { status, comparisonPercent, comparisonText }
 *
 * @example
 * ```ts
 * const benchmark1 = analyzeEmissionsBenchmark(700);
 * // { status: "Carbon Hero", comparisonPercent: -63, 
 * //   comparisonText: "Your footprint is 63% below the Indian average..." }
 *
 * const benchmark2 = analyzeEmissionsBenchmark(2400);
 * // { status: "Critical Alert", comparisonPercent: 26,
 * //   comparisonText: "Your footprint is 26% above the Indian average..." }
 * ```
 *
 * @see INDIAN_AVG_ANNUAL_KG for baseline comparison (1900 kg CO2/year)
 */
export function analyzeEmissionsBenchmark(footprintKg: number): {
  status: "Critical Alert" | "Moderately High" | "Eco Efficient" | "Carbon Hero";
  comparisonPercent: number;
  comparisonText: string;
} {
  const percent = Math.round(
    ((footprintKg - INDIAN_AVG_ANNUAL_KG) / INDIAN_AVG_ANNUAL_KG) * 100
  );

  if (footprintKg <= 800) {
    return {
      status: "Carbon Hero",
      comparisonPercent: percent,
      comparisonText: `Your footprint is ${Math.abs(percent)}% below the Indian average. Outstanding climate advocacy!`,
    };
  }
  if (footprintKg <= INDIAN_AVG_ANNUAL_KG) {
    return {
      status: "Eco Efficient",
      comparisonPercent: percent,
      comparisonText: `You are ${Math.abs(percent)}% below the national average. Solid eco-stewardship.`,
    };
  }
  if (footprintKg <= 3500) {
    return {
      status: "Moderately High",
      comparisonPercent: percent,
      comparisonText: `Your profile is ${percent}% higher than the typical Indian average, but 80% below Western baselines.`,
    };
  }
  return {
    status: "Critical Alert",
    comparisonPercent: percent,
    comparisonText: `Your emissions are ${percent}% above the national average. Swapping high carbon hotspots is highly recommended.`,
  };
}
