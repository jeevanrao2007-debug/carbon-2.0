import assert from "node:assert";
import { calculateIndianFootprint, calculateWhatIfSavings, analyzeEmissionsBenchmark } from "./utils.js";
import { UserProfile, SimulatorState } from "./types.js";

console.log("======================================= ");
console.log("🧪 RUNNING SUITE: CARBON CALCULATION TESTS");
console.log("======================================= ");

try {
  // Test Case 1: Standard Indian Profile
  const baselineProfile: UserProfile = {
    carbonFootprint: 0,
    transportMode: "Petrol",
    transportDistance: 100, // 100 km/week
    dietType: "Standard Indian",
    acUsage: "Standard 3-Star",
    acHours: 6, // 6 hrs/day
    deliveryFreq: "Few times/week",
    electricityBill: 3500, // INR/month
    lpgMonths: 2, // cylinder lasts 2 months
    shoppingFreq: "Weekly"
  };

  const footprint1 = calculateIndianFootprint(baselineProfile);
  console.log(`✅ Test Baseline: Footprint computed as ${footprint1} kg CO2e/year`);
  assert.ok(footprint1 > 0, "Carbon footprint should be positive");
  assert.ok(footprint1 > 1000, "Typical petrol household should have significant baseline emissions");

  // Test Case 2: Comparison of Transport Modes
  const electricProfile: UserProfile = {
    ...baselineProfile,
    transportMode: "Electric"
  };
  const footprintElectric = calculateIndianFootprint(electricProfile);
  console.log(`✅ Test Transport Modes: Electric: ${footprintElectric} kg/yr vs Petrol: ${footprint1} kg/yr`);
  assert.ok(footprintElectric < footprint1, "EV carbon footprint should be significantly lower than petrol");

  // Test Case 3: Simulator What-If calculations
  const simState: SimulatorState = {
    publicTransportRatio: 50, // Swap 50% car trips with metro
    dietVegRatio: 80, // 80% millet/veg
    acHoursReduction: 2, // shave 2 hrs/day
    solarCapacity: 2 // 2kW solar rooftop panel
  };

  const simulated = calculateWhatIfSavings(baselineProfile, simState);
  console.log("✅ Test Simulator Integration:");
  console.log(`   - Carbon Saved: ${simulated.carbonSavedKg} kg CO2e/yr`);
  console.log(`   - Money Saved: ₹${simulated.moneySavedInr}/yr`);
  console.log(`   - Equal Trees planted: ${simulated.equivalentTrees}`);
  console.log(`   - Mapped Sim Footprint: ${simulated.newFootprintKg} kg CO2e/yr`);

  assert.ok(simulated.carbonSavedKg > 0, "Simulator should register carbon offsets as positive savings");
  assert.ok(simulated.moneySavedInr > 0, "Simulator should calculate relative electricity/fuel cost savings");
  assert.strictEqual(simulated.newFootprintKg, Math.max(0, footprint1 - simulated.carbonSavedKg), "Simulated footprint must equal baseline minus savings");

  // Test Case 4: Benchmark Analyzer
  const heroBenchmark = analyzeEmissionsBenchmark(600);
  assert.strictEqual(heroBenchmark.status, "Carbon Hero", "Emissions under 800 kg must yield 'Carbon Hero' status");
  console.log("✅ Test Benchmark Categorization: Status: 'Carbon Hero' validated below 800kg target");

  const alertBenchmark = analyzeEmissionsBenchmark(4000);
  assert.strictEqual(alertBenchmark.status, "Critical Alert", "Emissions above 3500 kg must yield 'Critical Alert' status");
  console.log("✅ Test Benchmark Categorization: Status: 'Critical Alert' validated above 3500kg target");

  console.log("\n======================================= ");
  console.log("🌟 ALL 4 DOMAIN ASSESSMENT TESTS PASSED SUCCESSFULLY! 🌟");
  console.log("======================================= \n");
  process.exit(0);

} catch (err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  console.error("❌ TEST FAILURE:", message);
  process.exit(1);
}
