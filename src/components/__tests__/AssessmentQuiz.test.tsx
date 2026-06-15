import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import AssessmentQuiz from "../AssessmentQuiz";
import { DEFAULT_USER_PROFILE } from "../../constants";

// Mock motion to prevent animation delays in tests
vi.mock("motion/react", () => ({
  motion: {
    div: ({ children, className }: Record<string, unknown>) => <div className={className as string}>{children as React.ReactNode}</div>,
  },
  AnimatePresence: ({ children }: Record<string, unknown>) => <>{children as React.ReactNode}</>,
}));

describe("AssessmentQuiz Component", () => {
  it("renders the first step on mount", () => {
    render(<AssessmentQuiz onComplete={vi.fn()} initialProfile={DEFAULT_USER_PROFILE} />);
    expect(screen.getByText("How do you usually travel?")).toBeInTheDocument();
    expect(screen.getByLabelText(/Step 1 of 4/)).toBeInTheDocument();
  });

  it("navigates forward when clicking Continue", async () => {
    render(<AssessmentQuiz onComplete={vi.fn()} initialProfile={DEFAULT_USER_PROFILE} />);
    
    const continueBtn = screen.getByRole("button", { name: "Go to next question" });
    fireEvent.click(continueBtn);
    
    // Step 2
    expect(await screen.findByText("What best describes your diet?")).toBeInTheDocument();
  });

  it("navigates backward when clicking Previous Step", async () => {
    render(<AssessmentQuiz onComplete={vi.fn()} initialProfile={DEFAULT_USER_PROFILE} />);
    
    const continueBtn = screen.getByRole("button", { name: "Go to next question" });
    fireEvent.click(continueBtn);
    
    const prevBtn = await screen.findByRole("button", { name: "Go to previous question" });
    fireEvent.click(prevBtn);
    
    // Back to Step 1
    expect(await screen.findByText("How do you usually travel?")).toBeInTheDocument();
  });

  it("calls onComplete with a structured profile on the final step", async () => {
    const onCompleteMock = vi.fn();
    render(<AssessmentQuiz onComplete={onCompleteMock} initialProfile={DEFAULT_USER_PROFILE} />);
    
    // Step 1: Transport
    const walkOption = screen.getByRole("button", { name: /Walking:/ });
    fireEvent.click(walkOption);
    fireEvent.click(screen.getByRole("button", { name: "Go to next question" }));
    
    // Step 2: Diet
    const veganOption = await screen.findByRole("button", { name: /Eggetarian:/ });
    fireEvent.click(veganOption);
    fireEvent.click(screen.getByRole("button", { name: "Go to next question" }));
    
    // Step 3: AC
    const acSlider = await screen.findByLabelText(/Daily air conditioning usage:/);
    fireEvent.change(acSlider, { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: "Go to next question" }));
    
    // Step 4: Deliveries
    const deliverySlider = await screen.findByLabelText(/Monthly food delivery orders:/);
    fireEvent.change(deliverySlider, { target: { value: "0" } });
    
    // Finish
    fireEvent.click(screen.getByRole("button", { name: "Generate my carbon footprint plan" }));
    
    expect(onCompleteMock).toHaveBeenCalledTimes(1);
    const passedProfile = onCompleteMock.mock.calls[0][0];
    
    expect(passedProfile.transportMode).toBe("None");
    expect(passedProfile.dietType).toBe("Millet-focused");
    expect(passedProfile.acUsage).toBe("No AC");
    expect(passedProfile.deliveryFreq).toBe("Rarely");
    expect(passedProfile.carbonFootprint).toBeGreaterThan(0); // Check that calc ran
  });
});
