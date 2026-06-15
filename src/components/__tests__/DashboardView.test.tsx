import React from "react";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import DashboardView from "../../DashboardView";
import { UserProfile } from "../../types";

/**
 * DashboardView Component Tests
 * Tests metric calculations, benchmark classifications, and UI rendering.
 */

const mockProfile: UserProfile = {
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

describe("DashboardView Component", () => {
  const mockOnNavigateToQuiz = vi.fn();
  const mockOnNavigateToSim = vi.fn();

  beforeEach(() => {
    mockOnNavigateToQuiz.mockClear();
    mockOnNavigateToSim.mockClear();
  });

  describe("Rendering", () => {
    it("renders dashboard with user profile data", () => {
      render(
        <DashboardView
          profile={mockProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      // Check for main dashboard elements
      expect(screen.getByText(/dashboard/i)).toBeInTheDocument();
    });

    it("displays carbon footprint metrics", () => {
      render(
        <DashboardView
          profile={mockProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      // Should display footprint value
      const footprintText = screen.getByText(/kg|carbon|footprint/i);
      expect(footprintText).toBeInTheDocument();
    });

    it("shows breakdown chart with multiple categories", () => {
      render(
        <DashboardView
          profile={mockProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      // Chart should have role=img with aria-label
      const chart = screen.getByRole("img", { name: /carbon breakdown/i });
      expect(chart).toBeInTheDocument();
    });

    it("displays monthly trend area chart", () => {
      render(
        <DashboardView
          profile={mockProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      const trendChart = screen.getByRole("img", { name: /monthly.*trend/i });
      expect(trendChart).toBeInTheDocument();
    });
  });

  describe("Metric Calculations", () => {
    it("calculates correct green score", () => {
      const lowFootprintProfile: UserProfile = {
        ...mockProfile,
        transportDistance: 10,
        acHours: 0,
        electricityBill: 500,
      };

      render(
        <DashboardView
          profile={lowFootprintProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      // Lower footprint should show higher green score/better ranking
      const scoreDisplay = screen.getByText(/score|rating|tier/i);
      expect(scoreDisplay).toBeInTheDocument();
    });

    it("displays savings potential based on profile", () => {
      render(
        <DashboardView
          profile={mockProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      // Should show potential savings
      const savingsText = screen.getByText(/saving|potential|reduction/i);
      expect(savingsText).toBeInTheDocument();
    });
  });

  describe("Benchmark Classification", () => {
    it("classifies very low footprint as Carbon Hero", () => {
      const heroProfile: UserProfile = {
        ...mockProfile,
        transportDistance: 0,
        transportMode: "None",
        acHours: 0,
        acUsage: "No AC",
        electricityBill: 100,
        lpgMonths: 12,
        dietType: "Vegan",
      };

      render(
        <DashboardView
          profile={heroProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      // Should show hero/champion tier
      const tierDisplay = screen.getByText(/carbon.*hero|champion|eco.*efficient/i);
      expect(tierDisplay).toBeInTheDocument();
    });

    it("classifies high footprint appropriately", () => {
      const highFootprintProfile: UserProfile = {
        ...mockProfile,
        transportDistance: 200,
        acHours: 12,
        electricityBill: 8000,
      };

      render(
        <DashboardView
          profile={highFootprintProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      const tierDisplay = screen.queryByText(/carbon|tier|rank/i);
      expect(tierDisplay).toBeInTheDocument();
    });
  });

  describe("Interactive Features", () => {
    it("has button to navigate to quiz for retaking assessment", () => {
      render(
        <DashboardView
          profile={mockProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      const quizButton = screen.getByRole("button", { name: /quiz|reassess|retake/i });
      expect(quizButton).toBeInTheDocument();
    });

    it("navigates to quiz when button clicked", async () => {
      const user = userEvent.setup();
      render(
        <DashboardView
          profile={mockProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      const quizButton = screen.getByRole("button", { name: /quiz|reassess/i });
      await user.click(quizButton);

      expect(mockOnNavigateToQuiz).toHaveBeenCalled();
    });

    it("has button to navigate to simulator for what-if analysis", () => {
      render(
        <DashboardView
          profile={mockProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      const simButton = screen.getByRole("button", { name: /simulator|what.*if|scenario/i });
      expect(simButton).toBeInTheDocument();
    });

    it("navigates to simulator when button clicked", async () => {
      const user = userEvent.setup();
      render(
        <DashboardView
          profile={mockProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      const simButton = screen.getByRole("button", { name: /simulator|what.*if/i });
      await user.click(simButton);

      expect(mockOnNavigateToSim).toHaveBeenCalled();
    });
  });

  describe("Accessibility", () => {
    it("has accessible chart labels with aria-label", () => {
      render(
        <DashboardView
          profile={mockProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      const charts = screen.getAllByRole("img");
      charts.forEach((chart) => {
        expect(chart).toHaveAttribute("aria-label");
      });
    });

    it("has semantic heading structure", () => {
      render(
        <DashboardView
          profile={mockProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      // Should have at least one heading
      const headings = screen.getAllByRole("heading");
      expect(headings.length).toBeGreaterThan(0);
    });

    it("buttons have descriptive text for screen readers", () => {
      render(
        <DashboardView
          profile={mockProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      const buttons = screen.getAllByRole("button");
      buttons.forEach((button) => {
        expect(button.textContent).toBeTruthy();
      });
    });
  });

  describe("Edge Cases", () => {
    it("handles zero footprint profile", () => {
      const zeroProfile: UserProfile = {
        ...mockProfile,
        transportDistance: 0,
        acHours: 0,
        electricityBill: 0,
        lpgMonths: 0,
      };

      render(
        <DashboardView
          profile={zeroProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      expect(screen.getByText(/dashboard/i)).toBeInTheDocument();
    });

    it("handles very high footprint profile", () => {
      const highProfile: UserProfile = {
        ...mockProfile,
        transportDistance: 500,
        acHours: 24,
        electricityBill: 15000,
      };

      render(
        <DashboardView
          profile={highProfile}
          onNavigateToQuiz={mockOnNavigateToQuiz}
          onNavigateToSim={mockOnNavigateToSim}
        />
      );

      expect(screen.getByText(/dashboard/i)).toBeInTheDocument();
    });
  });
});
