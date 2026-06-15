export interface UserProfile {
  carbonFootprint: number; // in kg CO2e / year
  transportMode: 'Electric' | 'CNG' | 'Petrol' | 'Diesel' | 'Metro/Train' | 'None';
  transportDistance: number; // km per week
  dietType: 'Vegan' | 'Vegetarian' | 'Standard Indian' | 'High Paneer/Dairy' | 'Millet-focused';
  acUsage: 'Inverter 5-Star' | 'Standard 3-Star' | 'Old/Window AC' | 'No AC';
  acHours: number; // hours per day
  deliveryFreq: 'Daily' | 'Few times/week' | 'Rarely' | 'Never';
  electricityBill: number; // Rs. per month
  lpgMonths: number; // how many months a single 14.2 kg LPG cylinder lasts
  shoppingFreq: 'Daily' | 'Weekly' | 'Monthly' | 'Rarely';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  emissionReduction: number; // kg CO2e/week saved
  difficulty: 'low' | 'medium' | 'high';
  points: number;
  category: 'Transport' | 'Diet' | 'Energy' | 'Deliveries';
  isActive: boolean;
  isCompleted: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  city: string;
  reduction: number; // kg saved this month
  points: number;
  badge: string;
  isCurrentUser?: boolean;
}

export interface SimulatorState {
  publicTransportRatio: number; // slider % (0 to 100) of car trips replaced
  dietVegRatio: number; // slider % (0 to 100) millet/veg meals share
  acHoursReduction: number; // slider hours (0 to 12) of AC usage cut per day
  solarCapacity: number; // slider kW (0 to 5) of solar rooftop capacity installed
}
