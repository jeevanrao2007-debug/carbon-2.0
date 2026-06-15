import "@testing-library/jest-dom";
import { vi } from "vitest";

// Polyfill for IntersectionObserver
window.IntersectionObserver = class IntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof IntersectionObserver;

// Polyfill for ResizeObserver
window.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

// Mock window.scrollTo
window.scrollTo = vi.fn();
