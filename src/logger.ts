/**
 * logger.ts
 * Centralized logging utilities for consistent debug output and error tracking.
 * Respects environment-based filtering to reduce noise in production.
 */

/**
 * Log levels for filtering and categorizing messages.
 */
export enum LogLevel {
  DEBUG = "DEBUG",
  INFO = "INFO",
  WARN = "WARN",
  ERROR = "ERROR",
}

/**
 * Interface for structured log entries.
 */
export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  error?: Error;
}

/**
 * Centralized logger instance with environment-aware filtering.
 *
 * **Behavior**:
 * - In development: All logs printed to console
 * - In production: Only WARN and ERROR level logs printed
 * - Error level: Includes stack traces and context object
 * - All logs timestamped for debugging reference
 *
 * @example
 * ```ts
 * logger.info("User completed quiz", { userId: "user-123" });
 * logger.warn("Profile validation took 150ms", { duration: 150 });
 * logger.error("API request failed", { endpoint: "/api/chat", status: 429 }, error);
 * ```
 */
export const logger = {
  /**
   * Log informational message (visible in development only).
   *
   * @param {string} message - Human-readable log message
   * @param {Record<string, unknown>} [context] - Optional structured data (user IDs, durations, etc.)
   */
  info: (message: string, context?: Record<string, unknown>) => {
    if (isDevelopment()) {
      const entry = createLogEntry(LogLevel.INFO, message, context);
      console.log(`[${entry.timestamp}] ${entry.level}: ${message}`, context || "");
    }
  },

  /**
   * Log debug message for development/troubleshooting (visible in development only).
   *
   * @param {string} message - Debug message
   * @param {Record<string, unknown>} [context] - Optional debug data
   *
   * @example
   * ```ts
   * logger.debug("Slider moved", { value: 75, duration: 23 });
   * ```
   */
  debug: (message: string, context?: Record<string, unknown>) => {
    if (isDevelopment()) {
      const entry = createLogEntry(LogLevel.DEBUG, message, context);
      console.debug(`[${entry.timestamp}] ${entry.level}: ${message}`, context || "");
    }
  },

  /**
   * Log warning message (visible in development and production).
   *
   * @param {string} message - Warning message
   * @param {Record<string, unknown>} [context] - Optional warning context
   *
   * @example
   * ```ts
   * logger.warn("Mission already completed", { missionId: "millet-swap" });
   * ```
   */
  warn: (message: string, context?: Record<string, unknown>) => {
    const entry = createLogEntry(LogLevel.WARN, message, context);
    console.warn(`[${entry.timestamp}] ${entry.level}: ${message}`, context || "");
  },

  /**
   * Log error message with optional error object (visible in development and production).
   *
   * **Stack traces included** for better debugging.
   *
   * @param {string} message - Error message
   * @param {Record<string, unknown>} [context] - Optional error context (request data, user info, etc.)
   * @param {Error} [error] - Optional Error object with stack trace
   *
   * @example
   * ```ts
   * try {
   *   await fetchLeaderboard();
   * } catch (error) {
   *   logger.error(
   *     "Failed to fetch leaderboard",
   *     { endpoint: "/api/leaderboard", retryCount: 2 },
   *     error as Error
   *   );
   * }
   * ```
   */
  error: (message: string, context?: Record<string, unknown>, error?: Error) => {
    const entry = createLogEntry(LogLevel.ERROR, message, context, error);
    console.error(`[${entry.timestamp}] ${entry.level}: ${message}`, {
      context: context || {},
      stack: error?.stack || "No stack trace",
    });
  },

  /**
   * Performance timing logger for measuring operation duration.
   *
   * **Usage pattern**:
   * ```ts
   * const timer = logger.startTimer("quiz-calculation");
   * // ... perform calculations ...
   * timer.end(); // Logs "quiz-calculation: 42ms"
   * ```
   *
   * @param {string} label - Operation name for logging
   * @returns {{ end: () => void }} Timer object with end() method
   */
  startTimer: (label: string) => {
    const start = performance.now();
    return {
      end: () => {
        const duration = Math.round(performance.now() - start);
        logger.debug(`${label}: ${duration}ms`);
      },
    };
  },
};

/**
 * Creates a structured log entry with timestamp.
 *
 * @internal
 * @param {LogLevel} level - Log level
 * @param {string} message - Log message
 * @param {Record<string, unknown>} [context] - Optional context
 * @param {Error} [error] - Optional error object
 * @returns {LogEntry} Structured log entry
 */
function createLogEntry(
  level: LogLevel,
  message: string,
  context?: Record<string, unknown>,
  error?: Error
): LogEntry {
  return {
    timestamp: new Date().toISOString(),
    level,
    message,
    context,
    error,
  };
}

/**
 * Checks if running in development environment.
 *
 * @internal
 * @returns {boolean} True if NODE_ENV is "development" or not set to "production"
 */
function isDevelopment(): boolean {
  if (typeof process !== "undefined" && process.env) {
    return process.env.NODE_ENV !== "production";
  }
  // Browser environment: check if debugging via localStorage
  try {
    return localStorage.getItem("DEBUG_MODE") === "true";
  } catch {
    return true; // Default to true if localStorage unavailable
  }
}
