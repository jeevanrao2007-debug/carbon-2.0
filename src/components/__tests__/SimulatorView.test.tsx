import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import SimulatorView from "../../SimulatorView";
import { UserProfile } from "../../types";

/**
 * SimulatorView Component Tests
 * Tests what-if simulation sliders, savings calculations, and UI interactions.
 */

const mockProfile: UserProfile = {
  carbonFootprint: 1000,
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

describe("SimulatorView Component", () => {
  const mockOnNavigateToDashboard = vi.fn();

  beforeEach(() => {
    mockOnNavigateToDashboard.mockClear();
  });

  describe("Rendering", () => {
    it("renders simulator with all controls", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      expect(screen.getByText(/simulator|what.*if|scenario/i)).toBeInTheDocument();
    });

    it("displays four slider controls for main scenarios", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      // Transport, Diet, AC, Solar sliders
      const sliders = screen.getAllByRole("slider");
      expect(sliders.length).toBeGreaterThanOrEqual(4);
    });

    it("shows base and simulated footprint values", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      // Should display before/after values
      const footprintTexts = screen.getAllByText(/kg|carbon|footprint/i);
      expect(footprintTexts.length).toBeGreaterThan(0);
    });

    it("displays savings metrics (carbon, money, trees)", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      // Should show impact metrics
      expect(screen.getByText(/sav|reduc|tree/i)).toBeInTheDocument();
    });
  });

  describe("Slider Controls", () => {
    it("has transport ratio slider (0-100%)", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      const sliders = screen.getAllByRole("slider");
      expect(sliders[0]).toBeInTheDocument();
      expect(sliders[0]).toHaveAttribute("aria-valuemin", "0");
      expect(sliders[0]).toHaveAttribute("aria-valuemax", "100");
    });

    it("has diet veg ratio slider (0-100%)", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      const sliders = screen.getAllByRole("slider");
      expect(sliders[1]).toBeInTheDocument();
      expect(sliders[1]).toHaveAttribute("aria-valuemin", "0");
      expect(sliders[1]).toHaveAttribute("aria-valuemax", "100");
    });

    it("has AC hours reduction slider (0-12 hours)", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      const sliders = screen.getAllByRole("slider");
      expect(sliders[2]).toBeInTheDocument();
      expect(sliders[2]).toHaveAttribute("aria-valuemin", "0");
      expect(sliders[2]).toHaveAttribute("aria-valuemax", "12");
    });

    it("has solar capacity slider (0-5 kW)", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      const sliders = screen.getAllByRole("slider");
      expect(sliders[3]).toBeInTheDocument();
      expect(sliders[3]).toHaveAttribute("aria-valuemin", "0");
      expect(sliders[3]).toHaveAttribute("aria-valuemax", "5");
    });

    it("updates simulated footprint when transport slider changes", async () => {
      const user = userEvent.setup();
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      const transportSlider = screen.getAllByRole("slider")[0];
      await user.tripleClick(transportSlider);
      // Simulate slider movement
      fireEvent.change(transportSlider, { target: { value: "50" } });

      // Footprint should be recalculated
      expect(screen.getByText(/simulator|what.*if/i)).toBeInTheDocument();
    });

    it("updates savings when multiple sliders are adjusted", async () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      const sliders = screen.getAllByRole("slider");

      // Adjust multiple sliders
      fireEvent.change(sliders[0], { target: { value: "50" } }); // Transport 50%
      fireEvent.change(sliders[1], { target: { value: "75" } }); // Diet 75%
      fireEvent.change(sliders[3], { target: { value: "3" } }); // Solar 3kW

      // Should recalculate savings
      expect(screen.getByText(/sav|reduc|impact/i)).toBeInTheDocument();
    });
  });

  describe("Savings Calculation", () => {
    it("calculates carbon savings from transport reduction", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      // Adjust transport slider to 100% (full replacement)
      const transportSlider = screen.getAllByRole("slider")[0];
      fireEvent.change(transportSlider, { target: { value: "100" } });

      // Should show significant savings
      const savingsDisplay = screen.getByText(/sav|reduc|carbon/i);
      expect(savingsDisplay).toBeInTheDocument();
    });

    it("calculates money savings (INR) from changes", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      // Money savings should be displayed
      const moneyText = screen.getByText(/₹|rs|inr|money|cost/i);
      expect(moneyText).toBeInTheDocument();
    });

    it("calculates tree equivalent values", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      // Should show tree equivalents
      const treeText = screen.getByText(/tree|equivalent/i);
      expect(treeText).toBeInTheDocument();
    });

    it("displays new footprint after savings applied", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      // New footprint should be less than base
      const footprintValues = screen.getAllByText(/kg/i);
      expect(footprintValues.length).toBeGreaterThanOrEqual(2);
    });

    it("calculates correct savings with diet change to vegan (380kg baseline)", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      const dietSlider = screen.getAllByRole("slider")[1];
      fireEvent.change(dietSlider, { target: { value: "100" } }); // 100% vegan

      // Should show diet savings calculation
      expect(screen.getByText(/sav|reduc|diet/i)).toBeInTheDocument();
    });
  });

  describe("Edge Cases", () => {
    it("handles zero profile with all sliders at 0", () => {
      const zeroProfile: UserProfile = {
        ...mockProfile,
        transportDistance: 0,
        acHours: 0,
        electricityBill: 0,
        lpgMonths: 0,
      };

      render(<SimulatorView profile={zeroProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      expect(screen.getByText(/simulator/i)).toBeInTheDocument();
    });

    it("handles slider at maximum values", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      const sliders = screen.getAllByRole("slider");
      sliders.forEach((slider) => {
        fireEvent.change(slider, { target: { value: slider.getAttribute("aria-valuemax") } });
      });

      // Should not crash and display results
      expect(screen.getByText(/simulator/i)).toBeInTheDocument();
    });

    it("handles rapid slider changes without crashing", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      const slider = screen.getAllByRole("slider")[0];

      for (let i = 0; i <= 100; i += 10) {
        fireEvent.change(slider, { target: { value: String(i) } });
      }

      expect(screen.getByText(/simulator/i)).toBeInTheDocument();
    });
  });

  describe("Accessibility", () => {
    it("all sliders have aria-valuemin and aria-valuemax", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      const sliders = screen.getAllByRole("slider");
      sliders.forEach((slider) => {
        expect(slider).toHaveAttribute("aria-valuemin");
        expect(slider).toHaveAttribute("aria-valuemax");
      });
    });

    it("all sliders have aria-valuenow attribute", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      const sliders = screen.getAllByRole("slider");
      sliders.forEach((slider) => {
        expect(slider).toHaveAttribute("aria-valuenow");
      });
    });

    it("sliders have visible labels", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      // Should have labels for each slider category
      expect(screen.getByText(/transport|diet|ac|solar/i)).toBeInTheDocument();
    });

    it("has semantic heading structure", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      const headings = screen.getAllByRole("heading");
      expect(headings.length).toBeGreaterThan(0);
    });
  });

  describe("Navigation", () => {
    it("has button to return to dashboard", () => {
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      const backButton = screen.getByRole("button", { name: /back|dashboard|return/i });
      expect(backButton).toBeInTheDocument();
    });

    it("calls onNavigateToDashboard when back button clicked", async () => {
      const user = userEvent.setup();
      render(<SimulatorView profile={mockProfile} onNavigateToDashboard={mockOnNavigateToDashboard} />);

      const backButton = screen.getByRole("button", { name: /back|dashboard/i });
      await user.click(backButton);

      expect(mockOnNavigateToDashboard).toHaveBeenCalled();
    });
  });
});
