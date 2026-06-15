import { describe, it, expect } from "vitest";
import { calculateIndianFootprint, calculateWhatIfSavings, analyzeEmissionsBenchmark } from "./utils";
import { UserProfile, SimulatorState } from "./types";

// ── Shared test fixture profiles ────────────────────────────────────────────

const ZERO_PROFILE: UserProfile = {
  carbonFootprint: 0,
  transportMode: "None",
  transportDistance: 0,
  dietType: "Vegan",
  acUsage: "No AC",
  acHours: 0,
  deliveryFreq: "Never",
  electricityBill: 0,
  lpgMonths: 0,
  shoppingFreq: "Rarely",
};

const STANDARD_PROFILE: UserProfile = {
  carbonFootprint: 0,
  transportMode: "Petrol",
  transportDistance: 100,
  dietType: "Standard Indian",
  acUsage: "Standard 3-Star",
  acHours: 6,
  deliveryFreq: "Few times/week",
  electricityBill: 3500,
  lpgMonths: 2,
  shoppingFreq: "Weekly",
};

const INACTIVE_SIM: SimulatorState = {
  publicTransportRatio: 0,
  dietVegRatio: 0,
  acHoursReduction: 0,
  solarCapacity: 0,
};

// ── calculateIndianFootprint ─────────────────────────────────────────────────

describe("calculateIndianFootprint", () => {
  it("computes standard Indian lifestyle baseline correctly", () => {
    // Transport: 100 * 52 * 0.17 = 884
    // Diet: 1150
    // AC: 6 * 1.3 * 240 * 0.82 = 1535.04
    // Electricity: (3500 / 7) * 12 * 0.82 = 4920
    // LPG: (12 / 2) * 49 = 294
    // Delivery + Shopping: 180 + 120 = 300
    // Total = 884 + 1150 + 1535.04 + 4920 + 294 + 300 = 9083.04 → 9083
    expect(calculateIndianFootprint(STANDARD_PROFILE)).toBe(9083);
  });

  it("handles the zero/minimal carbon lifestyle edge case correctly", () => {
    const ultraGreenProfile: UserProfile = {
      ...ZERO_PROFILE,
      dietType: "Millet-focused",
      shoppingFreq: "Rarely",
    };
    // Diet: 380 + Shopping: 10 = 390
    expect(calculateIndianFootprint(ultraGreenProfile)).toBe(390);
  });

  it("calculates the maximum output scenario correctly for a high-consuming profile", () => {
    const heavyProfile: UserProfile = {
      carbonFootprint: 0,
      transportMode: "Diesel",
      transportDistance: 500,
      dietType: "High Paneer/Dairy",
      acUsage: "Old/Window AC",
      acHours: 24,
      deliveryFreq: "Daily",
      electricityBill: 15000,
      lpgMonths: 1,
      shoppingFreq: "Daily",
    };
    // Transport: 500 * 52 * 0.20 = 5200
    // Diet: 1600
    // AC: 24 * 1.8 * 240 * 0.82 = 8501.76
    // Electricity: (15000 / 7) * 12 * 0.82 ≈ 21085.714
    // LPG: 12 * 49 = 588
    // Delivery + Shopping: 480 + 320 = 800
    // Total ≈ 37775.474 → 37775
    expect(calculateIndianFootprint(heavyProfile)).toBe(37775);
  });

  it("scales transport emissions correctly for each mode", () => {
    const baseEmissions = calculateIndianFootprint({ ...ZERO_PROFILE, dietType: "Vegan" });

    const petrolResult = calculateIndianFootprint({ ...ZERO_PROFILE, dietType: "Vegan", transportMode: "Petrol",      transportDistance: 100 }) - baseEmissions;
    const dieselResult = calculateIndianFootprint({ ...ZERO_PROFILE, dietType: "Vegan", transportMode: "Diesel",      transportDistance: 100 }) - baseEmissions;
    const cngResult    = calculateIndianFootprint({ ...ZERO_PROFILE, dietType: "Vegan", transportMode: "CNG",         transportDistance: 100 }) - baseEmissions;
    const evResult     = calculateIndianFootprint({ ...ZERO_PROFILE, dietType: "Vegan", transportMode: "Electric",    transportDistance: 100 }) - baseEmissions;
    const metroResult  = calculateIndianFootprint({ ...ZERO_PROFILE, dietType: "Vegan", transportMode: "Metro/Train", transportDistance: 100 }) - baseEmissions;

    expect(petrolResult).toBe(884);
    expect(dieselResult).toBe(1040);
    expect(cngResult).toBe(572);
    expect(evResult).toBe(260);
    expect(metroResult).toBe(104);
  });

  it("calculates diet type factors correctly", () => {
    const base = { ...ZERO_PROFILE };
    expect(calculateIndianFootprint({ ...base, dietType: "Vegan"           })).toBe(510);
    expect(calculateIndianFootprint({ ...base, dietType: "Vegetarian"      })).toBe(760);
    expect(calculateIndianFootprint({ ...base, dietType: "Standard Indian" })).toBe(1160);
    expect(calculateIndianFootprint({ ...base, dietType: "High Paneer/Dairy" })).toBe(1610);
    expect(calculateIndianFootprint({ ...base, dietType: "Millet-focused"  })).toBe(390);
  });

  it("disregards LPG emissions when cylinder months is zero or negative", () => {
    const base = { ...ZERO_PROFILE };
    expect(calculateIndianFootprint({ ...base, lpgMonths: 0  })).toBe(510);
    expect(calculateIndianFootprint({ ...base, lpgMonths: -1 })).toBe(510);
  });

  it("clamps negative transport distance to zero", () => {
    const result = calculateIndianFootprint({ ...ZERO_PROFILE, transportMode: "Petrol", transportDistance: -100 });
    // Should behave the same as 0 km
    expect(result).toBe(calculateIndianFootprint({ ...ZERO_PROFILE, transportMode: "Petrol", transportDistance: 0 }));
  });

  it("clamps negative electricity bill to zero emissions", () => {
    const result = calculateIndianFootprint({ ...ZERO_PROFILE, electricityBill: -500 });
    expect(result).toBe(calculateIndianFootprint({ ...ZERO_PROFILE, electricityBill: 0 }));
  });
});

// ── calculateWhatIfSavings ───────────────────────────────────────────────────

describe("calculateWhatIfSavings", () => {
  it("returns zero savings when all simulator sliders are at zero", () => {
    const result = calculateWhatIfSavings(STANDARD_PROFILE, INACTIVE_SIM);
    expect(result.carbonSavedKg).toBe(0);
    expect(result.moneySavedInr).toBe(0);
    expect(result.equivalentTrees).toBe(0);
    expect(result.newFootprintKg).toBe(9083);
  });

  it("calculates cumulative positive offsets when all sliders are fully active", () => {
    const activeSim: SimulatorState = {
      publicTransportRatio: 100,
      dietVegRatio: 100,
      acHoursReduction: 6,
      solarCapacity: 3,
    };
    const result = calculateWhatIfSavings(STANDARD_PROFILE, activeSim);
    expect(result.carbonSavedKg).toBeGreaterThan(0);
    expect(result.moneySavedInr).toBeGreaterThan(0);
    expect(result.newFootprintKg).toBeLessThan(9083);
  });

  it("newFootprintKg never goes below zero even with excessive solar", () => {
    const extremeSim: SimulatorState = {
      publicTransportRatio: 100,
      dietVegRatio: 100,
      acHoursReduction: 24,
      solarCapacity: 999, // extreme solar
    };
    const result = calculateWhatIfSavings(STANDARD_PROFILE, extremeSim);
    expect(result.newFootprintKg).toBeGreaterThanOrEqual(0);
  });

  it("equivalentTrees is always non-negative", () => {
    const result = calculateWhatIfSavings(STANDARD_PROFILE, INACTIVE_SIM);
    expect(result.equivalentTrees).toBeGreaterThanOrEqual(0);
  });

  it("AC reduction is capped at actual AC hours in profile", () => {
    // Profile has 6 AC hours. Simulator requests 24h reduction — should only cut 6h.
    const sim: SimulatorState = { publicTransportRatio: 0, dietVegRatio: 0, acHoursReduction: 24, solarCapacity: 0 };
    const resultCapped = calculateWhatIfSavings(STANDARD_PROFILE, sim);
    const simExact: SimulatorState = { publicTransportRatio: 0, dietVegRatio: 0, acHoursReduction: 6, solarCapacity: 0 };
    const resultExact = calculateWhatIfSavings(STANDARD_PROFILE, simExact);
    expect(resultCapped.carbonSavedKg).toBe(resultExact.carbonSavedKg);
  });
});

// ── analyzeEmissionsBenchmark ────────────────────────────────────────────────

describe("analyzeEmissionsBenchmark", () => {
  it("determines 'Carbon Hero' for emissions at or below 800 kg", () => {
    expect(analyzeEmissionsBenchmark(800).status).toBe("Carbon Hero");
    expect(analyzeEmissionsBenchmark(500).status).toBe("Carbon Hero");
    expect(analyzeEmissionsBenchmark(1).status).toBe("Carbon Hero");
  });

  it("determines 'Eco Efficient' for emissions from 801 to 1900 kg", () => {
    expect(analyzeEmissionsBenchmark(801).status).toBe("Eco Efficient");
    expect(analyzeEmissionsBenchmark(1500).status).toBe("Eco Efficient");
    expect(analyzeEmissionsBenchmark(1900).status).toBe("Eco Efficient");
  });

  it("determines 'Moderately High' for emissions from 1901 to 3500 kg", () => {
    expect(analyzeEmissionsBenchmark(1901).status).toBe("Moderately High");
    expect(analyzeEmissionsBenchmark(2800).status).toBe("Moderately High");
    expect(analyzeEmissionsBenchmark(3500).status).toBe("Moderately High");
  });

  it("determines 'Critical Alert' for emissions above 3500 kg", () => {
    expect(analyzeEmissionsBenchmark(3501).status).toBe("Critical Alert");
    expect(analyzeEmissionsBenchmark(4500).status).toBe("Critical Alert");
  });

  it("'Carbon Hero' status has negative comparisonPercent", () => {
    expect(analyzeEmissionsBenchmark(500).comparisonPercent).toBeLessThan(0);
  });

  it("comparisonText contains 'Outstanding' for Carbon Hero", () => {
    expect(analyzeEmissionsBenchmark(500).comparisonText).toContain("Outstanding");
  });

  it("comparisonText contains 'Solid eco-stewardship' for Eco Efficient", () => {
    expect(analyzeEmissionsBenchmark(1500).comparisonText).toContain("Solid eco-stewardship");
  });

  it("comparisonText contains 'national average' and 'Swapping' for Critical Alert", () => {
    const result = analyzeEmissionsBenchmark(4500);
    expect(result.comparisonText).toContain("national average");
    expect(result.comparisonText).toContain("Swapping");
  });
});
