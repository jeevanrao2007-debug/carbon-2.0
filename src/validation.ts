/**
 * validation.ts
 * Centralized input validation and type guards for user data.
 * Ensures data integrity and provides clear error messages for invalid inputs.
 */

import { UserProfile, Mission, SimulatorState } from "./types";

/**
 * Validates that a UserProfile object contains all required fields with correct types.
 * Returns the profile if valid, or an error object if invalid.
 *
 * **Validations**:
 * - All required fields present (transportMode, dietType, acUsage, etc.)
 * - Numeric fields are numbers and ≥ 0 (distance, hours, bill)
 * - Select fields match known enum values
 * - Email is optional but if present, must be valid format
 *
 * @param {unknown} data - Data to validate (could be user input, JSON parse result, etc.)
 * @returns {{ success: true, data: UserProfile } | { success: false, error: string }}
 *
 * @example
 * ```ts
 * const result = validateUserProfile(jsonData);
 * if (result.success) {
 *   console.log("Profile is valid:", result.data);
 * } else {
 *   console.error("Validation failed:", result.error);
 * }
 * ```
 */
export function validateUserProfile(data: unknown): {
  success: boolean;
  data?: UserProfile;
  error?: string;
} {
  if (typeof data !== "object" || data === null) {
    return { success: false, error: "Profile must be an object" };
  }

  const profile = data as Record<string, unknown>;

  // Check required string fields with known values
  const transportModes = [
    "Petrol",
    "Diesel",
    "CNG",
    "Electric",
    "Metro/Train",
    "None",
  ];
  const dietTypes = [
    "High Paneer/Dairy",
    "Standard Indian",
    "Vegetarian",
    "Vegan",
    "Millet-focused",
  ];
  const acUsages = ["Old/Window AC", "Standard 3-Star", "Inverter 5-Star", "No AC"];
  const frequencies = ["Daily", "Few times/week", "Weekly", "Monthly", "Rarely", "Never"];

  if (!transportModes.includes(profile.transportMode as string)) {
    return { success: false, error: "Invalid transportMode" };
  }

  if (!dietTypes.includes(profile.dietType as string)) {
    return { success: false, error: "Invalid dietType" };
  }

  if (!acUsages.includes(profile.acUsage as string)) {
    return { success: false, error: "Invalid acUsage" };
  }

  if (!frequencies.includes(profile.deliveryFreq as string)) {
    return { success: false, error: "Invalid deliveryFreq" };
  }

  if (!frequencies.includes(profile.shoppingFreq as string)) {
    return { success: false, error: "Invalid shoppingFreq" };
  }

  // Check numeric fields
  const numericFields = [
    "carbonFootprint",
    "transportDistance",
    "acHours",
    "electricityBill",
    "lpgMonths",
  ];
  for (const field of numericFields) {
    const value = profile[field];
    if (typeof value !== "number" || value < 0 || !isFinite(value)) {
      return { success: false, error: `Invalid ${field}: must be non-negative number` };
    }
  }

  // Optional email field validation
  if (profile.email !== undefined) {
    if (typeof profile.email !== "string") {
      return { success: false, error: "Email must be a string" };
    }
    if (profile.email && !/^[\w.-]+@[\w.-]+\.\w+$/.test(profile.email)) {
      return { success: false, error: "Invalid email format" };
    }
  }

  return {
    success: true,
    data: profile as unknown as UserProfile,
  };
}

/**
 * Validates that a SimulatorState object contains valid slider values.
 * All slider values should be numbers within their expected ranges.
 *
 * **Range validations**:
 * - publicTransportRatio: 0-100 (percentage)
 * - dietVegRatio: 0-100 (percentage)
 * - acHoursReduction: 0-12 (hours, max daily AC reduction)
 * - solarCapacity: 0-5 (kW rooftop installation)
 *
 * @param {unknown} data - Data to validate
 * @returns {{ success: true, data: SimulatorState } | { success: false, error: string }}
 *
 * @example
 * ```ts
 * const sliderState = {
 *   publicTransportRatio: 50,
 *   dietVegRatio: 75,
 *   acHoursReduction: 2,
 *   solarCapacity: 3
 * };
 * const result = validateSimulatorState(sliderState);
 * ```
 */
export function validateSimulatorState(data: unknown): {
  success: boolean;
  data?: SimulatorState;
  error?: string;
} {
  if (typeof data !== "object" || data === null) {
    return { success: false, error: "Simulator state must be an object" };
  }

  const state = data as Record<string, unknown>;

  // Validate each slider field with its range
  const fields: Record<string, { min: number; max: number }> = {
    publicTransportRatio: { min: 0, max: 100 },
    dietVegRatio: { min: 0, max: 100 },
    acHoursReduction: { min: 0, max: 12 },
    solarCapacity: { min: 0, max: 5 },
  };

  for (const [field, range] of Object.entries(fields)) {
    const value = state[field];

    if (typeof value !== "number") {
      return {
        success: false,
        error: `${field} must be a number, got ${typeof value}`,
      };
    }

    if (value < range.min || value > range.max) {
      return {
        success: false,
        error: `${field} must be between ${range.min} and ${range.max}, got ${value}`,
      };
    }

    if (!isFinite(value)) {
      return { success: false, error: `${field} must be a finite number` };
    }
  }

  return {
    success: true,
    data: state as unknown as SimulatorState,
  };
}

/**
 * Type guard to check if an unknown value is a valid UserProfile.
 *
 * **Usage in type narrowing**:
 * ```ts
 * const data: unknown = getUserData();
 * if (isUserProfile(data)) {
 *   // ✅ TypeScript now knows data is UserProfile
 *   console.log(data.transportMode);
 * } else {
 *   console.error("Invalid profile data");
 * }
 * ```
 *
 * @param {unknown} value - Value to check
 * @returns {boolean} True if value is a valid UserProfile
 */
export function isUserProfile(value: unknown): value is UserProfile {
  const result = validateUserProfile(value);
  return result.success;
}

/**
 * Type guard to check if an unknown value is a valid SimulatorState.
 *
 * @param {unknown} value - Value to check
 * @returns {boolean} True if value is a valid SimulatorState
 */
export function isSimulatorState(value: unknown): value is SimulatorState {
  const result = validateSimulatorState(value);
  return result.success;
}

/**
 * Clamps a numeric value within a specified range.
 * Used to safely bound slider input values.
 *
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum allowed value
 * @param {number} max - Maximum allowed value
 * @returns {number} Clamped value
 *
 * @example
 * ```ts
 * clampNumber(150, 0, 100)  // Returns 100
 * clampNumber(-5, 0, 100)   // Returns 0
 * clampNumber(50, 0, 100)   // Returns 50
 * ```
 */
export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Sanitizes user input string to prevent XSS attacks.
 * Escapes HTML special characters and removes potentially dangerous content.
 *
 * @param {string} input - User input string
 * @returns {string} Sanitized string safe for display
 *
 * @example
 * ```ts
 * sanitizeInput("<img src=x onerror='alert(1)'>")
 * // Returns: "&lt;img src=x onerror='alert(1)'&gt;"
 * ```
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== "string") return "";

  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}
