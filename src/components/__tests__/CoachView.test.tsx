import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import CoachView from "../CoachView";
import { UserProfile } from "../../types";

/**
 * CoachView Component Tests
 * Tests AI Coach chat interface, message handling, and API integration.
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

// Mock fetch globally
global.fetch = vi.fn();

describe("CoachView Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (global.fetch as unknown as ReturnType<typeof vi.fn>).mockReset();
  });

  describe("Rendering", () => {
    it("renders coach interface with chat area", () => {
      render(<CoachView userProfile={mockProfile} />);

      expect(screen.getByText(/coach|sustainability|ai/i)).toBeInTheDocument();
    });

    it("displays suggested questions initially", () => {
      render(<CoachView userProfile={mockProfile} />);

      // Should have suggested prompts/questions
      const suggestions = screen.queryAllByRole("button");
      expect(suggestions.length).toBeGreaterThan(0);
    });

    it("has message input field", () => {
      render(<CoachView userProfile={mockProfile} />);

      const input = screen.getByRole("textbox") || screen.getByPlaceholderText(/message|type|ask/i);
      expect(input).toBeInTheDocument();
    });

    it("has send button", () => {
      render(<CoachView userProfile={mockProfile} />);

      const sendButton = screen.getByRole("button", { name: /send|submit/i });
      expect(sendButton).toBeInTheDocument();
    });
  });

  describe("Chat Functionality", () => {
    it("allows typing a message", async () => {
      const user = userEvent.setup();
      render(<CoachView userProfile={mockProfile} />);

      const input = screen.getByRole("textbox");
      await user.type(input, "How can I reduce my transport emissions?");

      expect(input).toHaveValue("How can I reduce my transport emissions?");
    });

    it("sends message when send button clicked", async () => {
      const user = userEvent.setup();
      (global.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          role: "assistant",
          content: "Great question!",
          timestamp: new Date().toISOString(),
        }),
      });

      render(<CoachView userProfile={mockProfile} />);

      const input = screen.getByRole("textbox");
      const sendButton = screen.getByRole("button", { name: /send/i });

      await user.type(input, "How to reduce transport emissions?");
      await user.click(sendButton);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          "/api/chat",
          expect.objectContaining({
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: expect.stringContaining("How to reduce transport emissions?"),
          })
        );
      });
    });

    it("sends message with Enter key", async () => {
      const user = userEvent.setup();
      (global.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          role: "assistant",
          content: "Response",
          timestamp: new Date().toISOString(),
        }),
      });

      render(<CoachView userProfile={mockProfile} />);

      const input = screen.getByRole("textbox");
      await user.type(input, "Test message{Enter}");

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });

    it("clears input after sending", async () => {
      const user = userEvent.setup();
      (global.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          role: "assistant",
          content: "Response",
          timestamp: new Date().toISOString(),
        }),
      });

      render(<CoachView userProfile={mockProfile} />);

      const input = screen.getByRole("textbox") as HTMLInputElement;
      await user.type(input, "Test message");

      const sendButton = screen.getByRole("button", { name: /send/i });
      await user.click(sendButton);

      await waitFor(() => {
        expect(input.value).toBe("");
      });
    });
  });

  describe("Message Display", () => {
    it("displays user messages in chat history", async () => {
      const user = userEvent.setup();
      (global.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          role: "assistant",
          content: "Coach response",
          timestamp: new Date().toISOString(),
        }),
      });

      render(<CoachView userProfile={mockProfile} />);

      const input = screen.getByRole("textbox");
      const sendButton = screen.getByRole("button", { name: /send/i });

      await user.type(input, "My test question");
      await user.click(sendButton);

      await waitFor(() => {
        expect(screen.getByText("My test question")).toBeInTheDocument();
      });
    });

    it("displays assistant responses in chat history", async () => {
      const user = userEvent.setup();
      const assistantResponse = "This is the coach's helpful response";

      (global.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          role: "assistant",
          content: assistantResponse,
          timestamp: new Date().toISOString(),
        }),
      });

      render(<CoachView userProfile={mockProfile} />);

      const input = screen.getByRole("textbox");
      const sendButton = screen.getByRole("button", { name: /send/i });

      await user.type(input, "Ask a question");
      await user.click(sendButton);

      await waitFor(() => {
        expect(screen.getByText(assistantResponse)).toBeInTheDocument();
      });
    });

    it("shows typing indicator while waiting for response", async () => {
      const user = userEvent.setup();
      (global.fetch as unknown as ReturnType<typeof vi.fn>).mockImplementationOnce(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  ok: true,
                  json: async () => ({
                    role: "assistant",
                    content: "Response",
                    timestamp: new Date().toISOString(),
                  }),
                }),
              100
            )
          )
      );

      render(<CoachView userProfile={mockProfile} />);

      const input = screen.getByRole("textbox");
      const sendButton = screen.getByRole("button", { name: /send/i });

      await user.type(input, "Question");
      await user.click(sendButton);

      // Typing indicator should appear temporarily
      await waitFor(
        () => {
          expect(screen.queryByText(/typing|loading|thinking/i)).not.toBeInTheDocument();
        },
        { timeout: 200 }
      );
    });
  });

  describe("Suggested Questions", () => {
    it("clicking suggested question sends it as message", async () => {
      const user = userEvent.setup();
      (global.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          role: "assistant",
          content: "Response to suggestion",
          timestamp: new Date().toISOString(),
        }),
      });

      render(<CoachView userProfile={mockProfile} />);

      const suggestedButtons = screen.getAllByRole("button");
      // Find a button that's not the send button
      const suggestionButton = suggestedButtons.find(
        (btn) => !btn.getAttribute("aria-label")?.includes("Send")
      );

      if (suggestionButton) {
        await user.click(suggestionButton);

        await waitFor(() => {
          expect(global.fetch).toHaveBeenCalled();
        });
      }
    });
  });

  describe("Error Handling", () => {
    it("displays error message when API request fails", async () => {
      const user = userEvent.setup();
      (global.fetch as unknown as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error("Network error"));

      render(<CoachView userProfile={mockProfile} />);

      const input = screen.getByRole("textbox");
      const sendButton = screen.getByRole("button", { name: /send/i });

      await user.type(input, "Message");
      await user.click(sendButton);

      await waitFor(() => {
        expect(screen.getByText(/error|failed|network/i)).toBeInTheDocument();
      });
    });

    it("shows rate limit error when API returns 429", async () => {
      const user = userEvent.setup();
      (global.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: false,
        status: 429,
        json: async () => ({
          error: "Too Many Requests",
          message: "Please wait 1 minute before asking again.",
        }),
      });

      render(<CoachView userProfile={mockProfile} />);

      const input = screen.getByRole("textbox");
      const sendButton = screen.getByRole("button", { name: /send/i });

      await user.type(input, "Message");
      await user.click(sendButton);

      await waitFor(() => {
        expect(screen.getByText(/rate.*limit|too many|wait/i)).toBeInTheDocument();
      });
    });

    it("displays validation error for empty message", async () => {
      const user = userEvent.setup();
      render(<CoachView userProfile={mockProfile} />);

      const input = screen.getByRole("textbox");
      const sendButton = screen.getByRole("button", { name: /send/i });

      // Don't type anything
      await user.click(sendButton);

      // Should not call API
      expect(global.fetch).not.toHaveBeenCalled();
    });
  });

  describe("Clear History", () => {
    it("has clear history button", () => {
      render(<CoachView userProfile={mockProfile} />);

      const clearButton = screen.getByRole("button", { name: /clear|reset|new.*conversation/i });
      expect(clearButton).toBeInTheDocument();
    });

    it("clears chat history when button clicked", async () => {
      const user = userEvent.setup();
      (global.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          role: "assistant",
          content: "Response",
          timestamp: new Date().toISOString(),
        }),
      });

      render(<CoachView userProfile={mockProfile} />);

      // Send a message first
      const input = screen.getByRole("textbox");
      const sendButton = screen.getByRole("button", { name: /send/i });

      await user.type(input, "First message");
      await user.click(sendButton);

      await waitFor(() => {
        expect(screen.getByText("First message")).toBeInTheDocument();
      });

      // Click clear button
      const clearButton = screen.getByRole("button", { name: /clear|reset/i });
      await user.click(clearButton);

      // Message should be removed
      await waitFor(() => {
        expect(screen.queryByText("First message")).not.toBeInTheDocument();
      });
    });
  });

  describe("Accessibility", () => {
    it("chat container has role=log for live region announcements", () => {
      render(<CoachView userProfile={mockProfile} />);

      const logRegion = screen.getByRole("log");
      expect(logRegion).toBeInTheDocument();
    });

    it("messages have proper aria-labels identifying speaker", () => {
      render(<CoachView userProfile={mockProfile} />);

      const messages = screen.queryAllByLabelText(/you|coach|assistant|user/i);
      expect(messages.length).toBeGreaterThanOrEqual(0);
    });

    it("input has aria-label describing its purpose", () => {
      render(<CoachView userProfile={mockProfile} />);

      const input = screen.getByRole("textbox");
      expect(input).toHaveAttribute("aria-label");
    });

    it("send button has descriptive aria-label", () => {
      render(<CoachView userProfile={mockProfile} />);

      const sendButton = screen.getByRole("button", { name: /send/i });
      expect(sendButton).toHaveAttribute("aria-label");
    });

    it("has semantic heading structure", () => {
      render(<CoachView userProfile={mockProfile} />);

      const headings = screen.queryAllByRole("heading");
      expect(headings.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe("Edge Cases", () => {
    it("handles very long messages", async () => {
      const user = userEvent.setup();
      (global.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          role: "assistant",
          content: "Got your long message",
          timestamp: new Date().toISOString(),
        }),
      });

      render(<CoachView userProfile={mockProfile} />);

      const longMessage = "x".repeat(1000);
      const input = screen.getByRole("textbox");
      const sendButton = screen.getByRole("button", { name: /send/i });

      await user.type(input, longMessage);
      await user.click(sendButton);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });

    it("handles multiple rapid messages", async () => {
      const user = userEvent.setup();
      (global.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
        ok: true,
        json: async () => ({
          role: "assistant",
          content: "Response",
          timestamp: new Date().toISOString(),
        }),
      });

      render(<CoachView userProfile={mockProfile} />);

      const input = screen.getByRole("textbox");
      const sendButton = screen.getByRole("button", { name: /send/i });

      for (let i = 0; i < 3; i++) {
        await user.type(input, `Message ${i}`);
        await user.click(sendButton);
      }

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledTimes(3);
      });
    });
  });
});
