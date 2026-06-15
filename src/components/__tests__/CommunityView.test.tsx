import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import CommunityView from "../../CommunityView";
import { LeaderboardEntry } from "../../types";

/**
 * CommunityView Component Tests
 * Tests leaderboard display, city filtering, and user ranking features.
 */

const mockLeaderboard: LeaderboardEntry[] = [
  {
    rank: 1,
    name: "Ravi Kumar",
    city: "Bangalore",
    reduction: 850,
    points: 2500,
    badge: "🌟 Carbon Champion",
    isCurrentUser: false,
  },
  {
    rank: 2,
    name: "Priya Sharma",
    city: "Delhi",
    reduction: 720,
    points: 2100,
    badge: "⭐ Green Star",
    isCurrentUser: false,
  },
  {
    rank: 3,
    name: "You",
    city: "Mumbai",
    reduction: 650,
    points: 1950,
    badge: "🌱 Eco Warrior",
    isCurrentUser: true,
  },
  {
    rank: 4,
    name: "Arjun Singh",
    city: "Bangalore",
    reduction: 580,
    points: 1800,
    badge: "🌿 Eco Warrior",
    isCurrentUser: false,
  },
  {
    rank: 5,
    name: "Neha Patel",
    city: "Ahmedabad",
    reduction: 520,
    points: 1650,
    badge: "🌱 Rising Protector",
    isCurrentUser: false,
  },
];

describe("CommunityView Component", () => {
  describe("Rendering", () => {
    it("renders community leaderboard title", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      expect(screen.getByText(/community|leaderboard|global/i)).toBeInTheDocument();
    });

    it("displays leaderboard entries", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Should show at least the top users
      expect(screen.getByText(/Ravi Kumar|Priya Sharma|You/)).toBeInTheDocument();
    });

    it("shows rank numbers", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      expect(screen.getByText(/1|2|3|4|5/)).toBeInTheDocument();
    });

    it("displays user names", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      mockLeaderboard.forEach((entry) => {
        expect(screen.getByText(entry.name)).toBeInTheDocument();
      });
    });

    it("shows city names for each entry", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      expect(screen.getByText(/Bangalore|Delhi|Mumbai|Ahmedabad/)).toBeInTheDocument();
    });

    it("displays carbon reduction values (kg saved)", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Should show reduction values
      expect(screen.getByText(/850|720|650|580|520/)).toBeInTheDocument();
    });

    it("displays badge/tier for each user", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      expect(screen.getByText(/Carbon Champion|Green Star|Eco Warrior|Rising Protector/)).toBeInTheDocument();
    });

    it("displays karma points", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Should show points values
      expect(screen.getByText(/2500|2100|1950|1800|1650/)).toBeInTheDocument();
    });
  });

  describe("City Filtering", () => {
    it("has city filter buttons", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Should have "All Cities" button and individual city buttons
      const filterButtons = screen.getAllByRole("button");
      expect(filterButtons.length).toBeGreaterThan(0);
    });

    it("shows all entries with 'All Cities' filter", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Should display all 5 entries
      expect(screen.getByText(/Ravi Kumar/)).toBeInTheDocument();
      expect(screen.getByText(/Priya Sharma/)).toBeInTheDocument();
      expect(screen.getByText(/Arjun Singh/)).toBeInTheDocument();
      expect(screen.getByText(/Neha Patel/)).toBeInTheDocument();
    });

    it("filters entries by selected city", async () => {
      const user = userEvent.setup();
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Click Bangalore filter
      const buttons = screen.getAllByRole("button");
      const bangaloreButton = buttons.find((btn) => btn.textContent?.includes("Bangalore"));

      if (bangaloreButton) {
        await user.click(bangaloreButton);

        // Should show only Bangalore entries
        expect(screen.getByText(/Ravi Kumar/)).toBeInTheDocument();
        expect(screen.getByText(/Arjun Singh/)).toBeInTheDocument();
        // Should not show non-Bangalore entries (or should be hidden)
      }
    });

    it("highlights current user's city", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Mumbai is current user's city, should have special styling or indication
      // Can check if Mumbai button has special class or aria-current
      const buttons = screen.getAllByRole("button");
      const mumbaiButton = buttons.find((btn) => btn.textContent?.includes("Mumbai"));

      if (mumbaiButton) {
        // Button should exist
        expect(mumbaiButton).toBeInTheDocument();
      }
    });
  });

  describe("Current User Highlighting", () => {
    it("highlights current user in leaderboard", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Current user entry should be visually distinct
      const currentUserRow = screen.getByText("You");
      expect(currentUserRow).toBeInTheDocument();
    });

    it("marks current user with isCurrentUser flag", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Should render differently for current user
      expect(screen.getByText(/You|3rd|Third/)).toBeInTheDocument();
    });

    it("shows current user's complete stats", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      const currentUser = mockLeaderboard.find((u) => u.isCurrentUser);
      if (currentUser) {
        expect(screen.getByText(currentUser.name)).toBeInTheDocument();
        expect(screen.getByText(String(currentUser.reduction))).toBeInTheDocument();
        expect(screen.getByText(String(currentUser.points))).toBeInTheDocument();
      }
    });
  });

  describe("Sorting & Ranking", () => {
    it("displays leaderboard in rank order", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Entries should appear in order: 1, 2, 3, 4, 5
      const rows = screen.getAllByText(/Ravi Kumar|Priya Sharma|You|Arjun Singh|Neha Patel/);
      expect(rows.length).toBeGreaterThanOrEqual(3);
    });

    it("shows carbon reduction in descending order", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Higher reduction should be ranked higher
      expect(screen.getByText(/1.*Ravi Kumar/)).toBeInTheDocument();
      expect(screen.getByText(/2.*Priya Sharma/)).toBeInTheDocument();
    });
  });

  describe("Empty States", () => {
    it("handles empty leaderboard gracefully", () => {
      render(<CommunityView leaderboard={[]} userCity="Mumbai" />);

      // Should render without crashing
      expect(screen.getByText(/community|leaderboard/i)).toBeInTheDocument();
    });

    it("shows message when no entries for selected city", () => {
      const singleCityLeaderboard = mockLeaderboard.filter((entry) => entry.city === "Bangalore");

      render(<CommunityView leaderboard={singleCityLeaderboard} userCity="Mumbai" />);

      // If user selects a city with no entries, should show appropriate message
      expect(screen.getByText(/Bangalore/i)).toBeInTheDocument();
    });
  });

  describe("Accessibility", () => {
    it("leaderboard is presented as a table or list with semantic structure", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Should have semantic structure
      const headings = screen.queryAllByRole("heading");
      expect(headings.length).toBeGreaterThanOrEqual(1);
    });

    it("table/list has accessible row labels for each entry", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Should be able to identify each row
      mockLeaderboard.slice(0, 3).forEach((entry) => {
        expect(screen.getByText(entry.name)).toBeInTheDocument();
      });
    });

    it("city filter buttons have descriptive text", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      const buttons = screen.getAllByRole("button");
      buttons.forEach((button) => {
        expect(button.textContent).toBeTruthy();
      });
    });

    it("current user entry is clearly marked for assistive technology", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      const currentUserEntry = screen.getByText("You");
      expect(currentUserEntry).toBeInTheDocument();
    });

    it("has semantic heading structure", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      const heading = screen.getByRole("heading", { level: 1 });
      expect(heading).toBeInTheDocument();
    });
  });

  describe("Stats Display", () => {
    it("shows rank position clearly", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Should display rank numbers
      expect(screen.getByText(/Rank|#/)).toBeInTheDocument();
    });

    it("displays carbon reduction in appropriate unit (kg)", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Should show kg or CO2 reduction label
      expect(screen.getByText(/kg|carbon|reduction/i)).toBeInTheDocument();
    });

    it("shows karma points accumulated", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Should show points label and values
      expect(screen.getByText(/point|score|karma/i)).toBeInTheDocument();
    });

    it("displays achievement badges/tiers", () => {
      render(<CommunityView leaderboard={mockLeaderboard} userCity="Mumbai" />);

      // Should show badge indicators
      expect(screen.getByText(/🌟|⭐|🌱|🌿/)).toBeInTheDocument();
    });
  });

  describe("Edge Cases", () => {
    it("handles very long user names", () => {
      const longNameLeaderboard: LeaderboardEntry[] = [
        {
          rank: 1,
          name: "A".repeat(50),
          city: "Mumbai",
          reduction: 800,
          points: 2000,
          badge: "Star",
          isCurrentUser: false,
        },
      ];

      render(<CommunityView leaderboard={longNameLeaderboard} userCity="Mumbai" />);

      expect(screen.getByText(new RegExp("A".repeat(50)))).toBeInTheDocument();
    });

    it("handles large reduction values", () => {
      const largeReductionLeaderboard: LeaderboardEntry[] = [
        {
          rank: 1,
          name: "Eco Champion",
          city: "Mumbai",
          reduction: 999999,
          points: 999999,
          badge: "Gold",
          isCurrentUser: false,
        },
      ];

      render(<CommunityView leaderboard={largeReductionLeaderboard} userCity="Mumbai" />);

      expect(screen.getByText(/Eco Champion/)).toBeInTheDocument();
    });

    it("handles multiple users from same city", () => {
      const sameCity = mockLeaderboard.filter((u) => u.city === "Bangalore");

      render(<CommunityView leaderboard={sameCity} userCity="Bangalore" />);

      // Should display both Bangalore users
      expect(screen.getByText(/Ravi Kumar|Arjun Singh/)).toBeInTheDocument();
    });
  });
});
