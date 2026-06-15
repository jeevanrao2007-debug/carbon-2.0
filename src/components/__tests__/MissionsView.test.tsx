import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import MissionsView from "../MissionsView";

describe("MissionsView Component", () => {
  it("renders the initial list of challenges", () => {
    render(<MissionsView karmaPoints={100} />);
    expect(screen.getByText("Use Metro Twice")).toBeInTheDocument();
    expect(screen.getByText("Reduce AC Usage by One Hour")).toBeInTheDocument();
  });

  it("updates challenge to active when 'Accept Challenge' is clicked", () => {
    render(<MissionsView karmaPoints={100} />);
    
    // Find the accept button for "Use Metro Twice"
    const acceptBtn = screen.getByRole("button", { name: "Accept the Use Metro Twice challenge" });
    fireEvent.click(acceptBtn);
    
    // Once active, the "Claim Reward" and "Opt Out" buttons appear
    expect(screen.getByRole("button", { name: /Claim reward for completing Use Metro Twice/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Opt out of Use Metro Twice challenge" })).toBeInTheDocument();
  });

  it("adds points to the total score and marks as completed when 'Claim Reward' is clicked", () => {
    render(<MissionsView karmaPoints={100} />);
    
    // Verify initial score is 100
    expect(screen.getByLabelText("100 points earned")).toBeInTheDocument();
    
    // Accept a challenge
    fireEvent.click(screen.getByRole("button", { name: "Accept the Use Metro Twice challenge" }));
    
    // Claim it (earns 100 points based on the mock data)
    fireEvent.click(screen.getByRole("button", { name: /Claim reward for completing Use Metro Twice/ }));
    
    // Completed badge should appear
    expect(screen.getByLabelText("Use Metro Twice — completed")).toBeInTheDocument();
    
    // Score should update to 200
    expect(screen.getByLabelText("200 points earned")).toBeInTheDocument();
  });
});
