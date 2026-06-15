/**
 * performance.ts
 * Web Vitals tracking and performance monitoring utilities.
 * Measures Core Web Vitals (LCP, FID/INP, CLS) and custom metrics.
 */

/**
 * Core Web Vitals metrics as defined by Google/Web.dev.
 * These are key performance indicators monitored by search engines and analytics platforms.
 */
export interface WebVitals {
  /** Largest Contentful Paint - Time until the largest DOM element is painted (target: ≤2.5s) */
  LCP?: number;

  /** Interaction to Next Paint / First Input Delay - Time from user interaction to response (target: ≤200ms) */
  INP?: number;

  /** Cumulative Layout Shift - Measure of visual stability / layout thrashing (target: ≤0.1) */
  CLS?: number;

  /** Time to First Byte - Server response time (target: ≤600ms) */
  TTFB?: number;

  /** First Contentful Paint - Time to first element painted (target: ≤1.8s) */
  FCP?: number;
}

/**
 * Global performance metrics store (in-memory).
 * In production, send these to analytics backend (Google Analytics, Datadog, etc.)
 */
export const performanceMetrics: WebVitals = {};

/**
 * Initializes Web Vitals tracking using the web-vitals library.
 * Call this function once on app startup (recommended in React.StrictMode or App root).
 *
 * **Usage**:
 * ```tsx
 * import { initWebVitalsTracking } from './performance';
 * useEffect(() => {
 *   initWebVitalsTracking();
 * }, []);
 * ```
 *
 * **Metrics Tracked**:
 * - LCP (Largest Contentful Paint): How quickly largest element appears
 * - INP (Interaction to Next Paint): Responsiveness to user input
 * - CLS (Cumulative Layout Shift): Visual stability / layout thrashing
 * - FCP (First Contentful Paint): Time to first pixel painted
 * - TTFB (Time to First Byte): Server response time
 */
export function initWebVitalsTracking(): void {
  // Dynamic import to avoid blocking app startup if library unavailable
  import("web-vitals").then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
    // LCP: Largest Contentful Paint
    getLCP((metric) => {
      performanceMetrics.LCP = metric.value;
      if (metric.value > 2500) {
        console.warn(`⚠️ LCP is high: ${metric.value}ms (target: ≤2500ms)`);
      }
    });

    // INP: Interaction to Next Paint (replaces FID in newer browsers)
    if (typeof performance !== "undefined" && performance.measure) {
      // Fallback to FID if INP not available
      getFID((metric) => {
        performanceMetrics.INP = metric.value;
        if (metric.value > 200) {
          console.warn(`⚠️ FID is high: ${metric.value}ms (target: ≤200ms)`);
        }
      });
    }

    // CLS: Cumulative Layout Shift
    getCLS((metric) => {
      performanceMetrics.CLS = metric.value;
      if (metric.value > 0.1) {
        console.warn(`⚠️ CLS is high: ${metric.value} (target: ≤0.1)`);
      }
    });

    // FCP: First Contentful Paint
    getFCP((metric) => {
      performanceMetrics.FCP = metric.value;
      if (metric.value > 1800) {
        console.warn(`⚠️ FCP is high: ${metric.value}ms (target: ≤1800ms)`);
      }
    });

    // TTFB: Time to First Byte
    getTTFB((metric) => {
      performanceMetrics.TTFB = metric.value;
      if (metric.value > 600) {
        console.warn(`⚠️ TTFB is high: ${metric.value}ms (target: ≤600ms)`);
      }
    });

    console.info("✅ Web Vitals tracking initialized");
  }).catch((error) => {
    console.warn("⚠️ web-vitals library not available for tracking:", error);
  });
}

/**
 * Measures custom operation performance using the Performance API.
 *
 * **Usage**:
 * ```tsx
 * const timer = measurePerformance("quiz-calculation");
 * // ... perform expensive operation ...
 * timer.end(); // Logs timing to Performance API
 * ```
 *
 * @param {string} label - Operation name (will appear in DevTools Performance tab)
 * @returns {{ end: () => number }} Timer object with end() method that returns duration in ms
 */
export function measurePerformance(label: string): { end: () => number } {
  const start = performance.now();
  const startMark = `${label}-start`;
  const endMark = `${label}-end`;

  performance.mark(startMark);

  return {
    end: () => {
      performance.mark(endMark);
      performance.measure(label, startMark, endMark);

      const duration = performance.now() - start;

      // Clean up marks to prevent cluttering
      performance.clearMarks(startMark);
      performance.clearMarks(endMark);

      console.debug(`⏱️ ${label}: ${duration.toFixed(2)}ms`);
      return duration;
    },
  };
}

/**
 * Reports performance metrics to an analytics backend.
 * In production, integrate with Google Analytics, Datadog, New Relic, etc.
 *
 * **Example integration with Google Analytics**:
 * ```tsx
 * reportPerformanceMetrics((metric) => {
 *   window.gtag?.('event', metric.name, {
 *     value: Math.round(metric.value),
 *     event_category: 'web_vital',
 *   });
 * });
 * ```
 *
 * @param {Function} callback - Called for each metric with { name, value } object
 */
export function reportPerformanceMetrics(callback: (metric: { name: string; value: number }) => void): void {
  Object.entries(performanceMetrics).forEach(([name, value]) => {
    if (value !== undefined) {
      callback({ name, value });
    }
  });
}

/**
 * Checks if performance metrics meet good standards (green thresholds).
 * Returns a health score (0-100) and recommendations.
 *
 * **Thresholds**:
 * - LCP ≤2.5s: Good
 * - FID/INP ≤200ms: Good
 * - CLS ≤0.1: Good
 *
 * @returns {Object} Performance health { score: 0-100, rating: 'Good'|'Needs Improvement'|'Poor', recommendations: string[] }
 *
 * @example
 * ```ts
 * const health = checkPerformanceHealth();
 * console.log(`Performance Score: ${health.score}/100 - ${health.rating}`);
 * health.recommendations.forEach(rec => console.log(`  • ${rec}`));
 * ```
 */
export function checkPerformanceHealth(): {
  score: number;
  rating: "Good" | "Needs Improvement" | "Poor";
  recommendations: string[];
} {
  let score = 100;
  const recommendations: string[] = [];

  // LCP assessment
  if (performanceMetrics.LCP !== undefined) {
    if (performanceMetrics.LCP > 4000) {
      score -= 30;
      recommendations.push("LCP is slow (>4s). Optimize large images, defer non-critical CSS, minimize JavaScript.");
    } else if (performanceMetrics.LCP > 2500) {
      score -= 15;
      recommendations.push("LCP could be faster (>2.5s). Consider optimizing above-the-fold content.");
    }
  }

  // FID/INP assessment
  if (performanceMetrics.INP !== undefined) {
    if (performanceMetrics.INP > 500) {
      score -= 25;
      recommendations.push("INP is slow (>500ms). Break up long JavaScript tasks, use Web Workers for heavy computation.");
    } else if (performanceMetrics.INP > 200) {
      score -= 10;
      recommendations.push("INP could be improved (>200ms). Profile with DevTools Performance tab.");
    }
  }

  // CLS assessment
  if (performanceMetrics.CLS !== undefined) {
    if (performanceMetrics.CLS > 0.25) {
      score -= 20;
      recommendations.push("CLS is high (>0.25). Specify dimensions for images, reserve space for ads/embeds, avoid top-inserting content.");
    } else if (performanceMetrics.CLS > 0.1) {
      score -= 8;
      recommendations.push("CLS could be reduced (>0.1). Review layout shifts in browser DevTools.");
    }
  }

  // FCP assessment
  if (performanceMetrics.FCP !== undefined) {
    if (performanceMetrics.FCP > 3000) {
      score -= 15;
      recommendations.push("FCP is slow (>3s). Optimize critical rendering path, reduce CSS/JS blocking time.");
    } else if (performanceMetrics.FCP > 1800) {
      score -= 5;
      recommendations.push("FCP could be improved (>1.8s). Consider code splitting or lazy loading.");
    }
  }

  const rating = score >= 80 ? "Good" : score >= 50 ? "Needs Improvement" : "Poor";

  return {
    score: Math.max(0, score),
    rating,
    recommendations: recommendations.length > 0 ? recommendations : ["✅ Performance metrics are within good ranges!"],
  };
}

/**
 * Gets a human-readable performance summary for logging/debugging.
 *
 * @returns {string} Formatted performance report with all metrics and health score
 */
export function getPerformanceSummary(): string {
  const health = checkPerformanceHealth();
  const lines = [
    `📊 Performance Report: ${health.rating} (Score: ${health.score}/100)`,
    `  LCP: ${performanceMetrics.LCP ? `${performanceMetrics.LCP.toFixed(0)}ms` : "N/A"}`,
    `  FID/INP: ${performanceMetrics.INP ? `${performanceMetrics.INP.toFixed(0)}ms` : "N/A"}`,
    `  CLS: ${performanceMetrics.CLS ? `${performanceMetrics.CLS.toFixed(3)}` : "N/A"}`,
    `  FCP: ${performanceMetrics.FCP ? `${performanceMetrics.FCP.toFixed(0)}ms` : "N/A"}`,
    `  TTFB: ${performanceMetrics.TTFB ? `${performanceMetrics.TTFB.toFixed(0)}ms` : "N/A"}`,
  ];

  if (health.recommendations.length > 0) {
    lines.push(`  Recommendations:`, ...health.recommendations.map((r) => `    • ${r}`));
  }

  return lines.join("\n");
}

/**
 * Enables automatic performance logging to console on page unload.
 * Useful for debugging in development/staging.
 *
 * @example
 * ```ts
 * if (isDevelopment()) {
 *   enablePerformanceLogging();
 * }
 * ```
 */
export function enablePerformanceLogging(): void {
  if (typeof window === "undefined") return;

  window.addEventListener("beforeunload", () => {
    console.log(getPerformanceSummary());
  });

  console.log("✅ Performance logging enabled - metrics will be logged on page unload");
}
