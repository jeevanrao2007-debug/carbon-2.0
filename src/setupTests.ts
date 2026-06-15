import "@testing-library/jest-dom";
import { vi } from "vitest";

// Polyfill for IntersectionObserver
window.IntersectionObserver = class IntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
} as any;

// Polyfill for ResizeObserver
window.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
} as any;

// Mock window.scrollTo
window.scrollTo = vi.fn();
