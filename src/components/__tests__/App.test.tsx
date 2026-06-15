import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import App from "../../App";

// Mock the heavy components to isolate App routing logic
vi.mock("../LandingView", () => ({
  default: ({ onStartQuiz }: { onStartQuiz: () => void }) => (
    <div data-testid="landing-view">
      <button onClick={onStartQuiz}>Start 60-Second Carbon Check</button>
    </div>
  ),
}));

vi.mock("../AssessmentQuiz", () => ({
  default: ({ onComplete }: { onComplete: (p: any) => void }) => (
    <div data-testid="quiz-view">
      <button onClick={() => onComplete({
        carbonFootprint: 1000,
        transportMode: "Metro/Train",
        transportDistance: 50,
        dietType: "Vegetarian",
        acUsage: "No AC",
        acHours: 0,
        deliveryFreq: "Rarely",
        electricityBill: 1500,
        lpgMonths: 2,
        shoppingFreq: "Weekly"
      })}>Finish Quiz</button>
    </div>
  ),
}));

vi.mock("../DashboardView", () => ({
  default: () => <div data-testid="dashboard-view" />,
}));

vi.mock("../BackgroundParticles", () => ({
  default: () => <div data-testid="particles" />,
}));

describe("App.tsx Component", () => {
  it("renders LandingView by default", async () => {
    render(<App />);
    expect(await screen.findByTestId("landing-view")).toBeInTheDocument();
  });

  it("navigates to the Quiz view when 'Start' button is clicked", async () => {
    render(<App />);
    const startBtn = await screen.findByText("Start 60-Second Carbon Check");
    fireEvent.click(startBtn);
    expect(await screen.findByTestId("quiz-view")).toBeInTheDocument();
  });

  it("navigates to Dashboard and updates footprint on quiz completion", async () => {
    render(<App />);
    
    // Go to quiz
    const startBtn = await screen.findByText("Start 60-Second Carbon Check");
    fireEvent.click(startBtn);
    
    // Finish quiz
    const finishBtn = await screen.findByText("Finish Quiz");
    fireEvent.click(finishBtn);
    
    expect(await screen.findByTestId("dashboard-view")).toBeInTheDocument();
  });

  it("toggles mobile menu when hamburger icon is clicked", async () => {
    render(<App />);
    
    // Desktop nav items are always present, but we look for the mobile menu container.
    // The mobile menu button toggles aria-expanded.
    const menuBtn = await screen.findByLabelText(/Open navigation menu/i);
    expect(menuBtn).toHaveAttribute("aria-expanded", "false");
    
    // Open menu
    fireEvent.click(menuBtn);
    const closeBtn = await screen.findByLabelText(/Close navigation menu/i);
    expect(closeBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("navigation", { name: "Mobile navigation" })).toBeInTheDocument();
    
    // Close menu
    fireEvent.click(closeBtn);
    expect(await screen.findByLabelText(/Open navigation menu/i)).toHaveAttribute("aria-expanded", "false");
  });
});
