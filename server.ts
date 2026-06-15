import dotenv from "dotenv";
dotenv.config();

import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { randomBytes } from "crypto";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// ── Production: Cache index.html in memory after first read ──────────────────
let cachedIndexHtml: string | null = null;
function getIndexHtml(distPath: string): string {
  if (!cachedIndexHtml) {
    cachedIndexHtml = fs.readFileSync(path.join(distPath, "index.html"), "utf-8");
  }
  return cachedIndexHtml;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

// ── Security: CSRF Token & CSP Nonce Management ──────────────────────────────
/** In-memory store of valid CSRF tokens with expiration (10 minutes) */
const csrfTokenStore = new Map<string, { createdAt: number }>();
const CSRF_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Generates a cryptographically secure CSRF token (hex string, 32 bytes = 64 chars).
 * Stores token in-memory with creation timestamp for expiration validation.
 */
function generateCSRFToken(): string {
  const token = randomBytes(32).toString("hex");
  csrfTokenStore.set(token, { createdAt: Date.now() });
  // Clean up expired tokens (older than 1 hour)
  for (const [existingToken, data] of csrfTokenStore.entries()) {
    if (Date.now() - data.createdAt > 60 * 60 * 1000) {
      csrfTokenStore.delete(existingToken);
    }
  }
  return token;
}

/**
 * Validates a CSRF token: checks existence and expiration.
 * Tokens are single-use (deleted after validation).
 */
function validateCSRFToken(token: unknown): boolean {
  if (typeof token !== "string") return false;
  const data = csrfTokenStore.get(token);
  if (!data) return false;
  if (Date.now() - data.createdAt > CSRF_EXPIRY_MS) {
    csrfTokenStore.delete(token);
    return false;
  }
  csrfTokenStore.delete(token); // Consume the token (single-use)
  return true;
}

/**
 * Generates a cryptographically secure nonce for CSP inline script/style tags (16 bytes = 24 chars base64).
 * Nonce should be unique per request.
 */
function generateCSPNonce(): string {
  return randomBytes(16).toString("base64");
}

// ── Middleware: Attach CSP nonce to response locals for Vite template injection ──
app.use((req, res, next) => {
  res.locals.cspNonce = generateCSPNonce();
  next();
});

// ── Security: Limit payload size to prevent buffer-overflow attacks ──────────
app.use(express.json({ limit: "50kb" }));

// ── Security: Comprehensive OWASP + CSP security headers ────────────────────
app.use((req, res, next) => {
  const nonce = res.locals.cspNonce;
  
  // Prevent MIME-type sniffing
  res.setHeader("X-Content-Type-Options", "nosniff");
  // Deny iframe embedding (clickjacking protection)
  res.setHeader("X-Frame-Options", "DENY");
  // Legacy XSS filter for older browsers
  res.setHeader("X-XSS-Protection", "1; mode=block");
  // Prevent referrer information leakage
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  // Force HTTPS for 1 year in production
  if (process.env.NODE_ENV === "production") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  // Content-Security-Policy: lock down resource loading with per-request nonce for inline scripts
  // NOTE: In dev, Vite HMR + React refresh need additional allowances.
  // In production, keep strict CSP as originally intended.

  const isProd = process.env.NODE_ENV === "production";

  const cspScriptSrc = isProd
    ? `script-src 'self' 'nonce-${nonce}'`
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval'";

  const cspStyleSrc = isProd
    ? `style-src 'self' 'nonce-${nonce}' https://fonts.googleapis.com`
    : "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com";

  const cspConnectSrc = isProd
    ? `connect-src 'self' https://generativelanguage.googleapis.com`
    : `connect-src 'self' ws: wss: https://generativelanguage.googleapis.com`;

  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      cspScriptSrc,
      cspStyleSrc,
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data:",
      cspConnectSrc,
      "frame-ancestors 'none'",
    ].join("; ")
  );
  // CORS: only allow same-origin requests to the API
  const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(",")
    : ["http://localhost:3000"];
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-CSRF-Token");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

// ── Security: Sliding-window in-memory rate limiter ─────────────────────────
const userRateLimits = new Map<string, { count: number; windowStart: number }>();
const LIMIT_WINDOW_MS = 60 * 1000;
const LIMIT_MAX_REQUESTS = 15;

const applyChatRateLimiter = (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void => {
  const clientIp = (
    (req.headers["x-forwarded-for"] as string) ||
    req.socket.remoteAddress ||
    "global-client"
  )
    .split(",")[0]
    .trim();
  const now = Date.now();

  let rateData = userRateLimits.get(clientIp);

  if (!rateData || now - rateData.windowStart > LIMIT_WINDOW_MS) {
    userRateLimits.set(clientIp, { count: 1, windowStart: now });
    return next();
  }

  rateData.count++;
  if (rateData.count > LIMIT_MAX_REQUESTS) {
    res.status(429).json({
      error: "Too Many Requests",
      message:
        "Our security ledger indicates excessive AI Coach consultations. Please wait 1 minute before asking again.",
    });
    return;
  }

  next();
};

// ── Security: Input validation helpers ──────────────────────────────────────
const VALID_ROLES = new Set(["user", "assistant"]);
const MAX_MESSAGE_CONTENT_LENGTH = 2000;
const MAX_MESSAGES_COUNT = 50;

/** Validates and sanitises a single string for safe embedding in a prompt */
function sanitizeString(value: unknown, maxLength = 200): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n\t]/g, " ").trim().slice(0, maxLength);
}

/** Validates a number is finite and within a given range */
function sanitizeNumber(value: unknown, min = 0, max = 1e6): number {
  const n = Number(value);
  if (!isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

// ── Gemini AI Client ─────────────────────────────────────────────────────────
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

if (apiKey) {
  aiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { "User-Agent": "aistudio-build" },
    },
  });
} else {
  console.warn(
    "⚠️ GEMINI_API_KEY is not defined. Chat assistant will run in preview/fallback mode."
  );
}

// ── API: Provide CSRF token ─────────────────────────────────────────────────
app.get("/api/csrf-token", (_req, res) => {
  const token = generateCSRFToken();
  res.json({ csrfToken: token });
});

// ── API: AI Coach endpoint ───────────────────────────────────────────────────
app.post("/api/chat", applyChatRateLimiter, async (req, res) => {
  try {
    // ── Security: Validate CSRF token (required for POST requests) ──────────
    const csrfToken = req.headers["x-csrf-token"];
    if (!validateCSRFToken(csrfToken)) {
      res.status(403).json({
        error: "CSRF token validation failed",
        message: "Invalid or expired CSRF token. Please refresh the page and try again.",
      });
      return;
    }

    const { messages, userProfile } = req.body;

    // ── Validate messages array ──────────────────────────────────────────────
    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: "A non-empty messages array is required." });
      return;
    }
    if (messages.length > MAX_MESSAGES_COUNT) {
      res.status(400).json({ error: "Too many messages in conversation history." });
      return;
    }
    for (const msg of messages) {
      if (!msg || typeof msg !== "object") {
        res.status(400).json({ error: "Each message must be an object." });
        return;
      }
      if (!VALID_ROLES.has(msg.role)) {
        res.status(400).json({ error: "Each message must have a valid role: 'user' or 'assistant'." });
        return;
      }
      if (typeof msg.content !== "string" || msg.content.length > MAX_MESSAGE_CONTENT_LENGTH) {
        res.status(400).json({
          error: `Each message content must be a string under ${MAX_MESSAGE_CONTENT_LENGTH} characters.`,
        });
        return;
      }
    }

    // ── Sanitize userProfile values before embedding in prompt ────────────
    let profileContext = "";
    if (userProfile && typeof userProfile === "object") {
      const fp    = sanitizeNumber(userProfile.carbonFootprint, 0, 100000);
      const mode  = sanitizeString(userProfile.transportMode);
      const dist  = sanitizeNumber(userProfile.transportDistance, 0, 5000);
      const diet  = sanitizeString(userProfile.dietType);
      const ac    = sanitizeString(userProfile.acUsage);
      const hours = sanitizeNumber(userProfile.acHours, 0, 24);
      const del   = sanitizeString(userProfile.deliveryFreq);
      const bill  = sanitizeNumber(userProfile.electricityBill, 0, 100000);

      profileContext = `
The user has shared their Carbon Footprint profile:
- Estimated Carbon Footprint: ${fp} kg CO2e/year
- Transportation: Mode: ${mode}, Distance: ${dist} km/week
- Diet profile: ${diet}
- Air conditioning: Mode: ${ac}, Duration: ${hours} hrs/day
- Food delivery frequency: ${del}
- Monthly electricity bill: Approx ₹${bill}/month
      `;
    }

    const systemInstruction = `
You are custom-built as "Carbon Compass India Advisory Coach", a world-class Indian sustainability scholar and personal ecological guide.
Your purpose is to answer questions, explain concepts, and give highly personalized advice on reducing carbon emissions in the context of Indian lifestyles and socio-economic realities.

Key Behavioral Guidelines:
1. Be ultra-pragmatic, realistic, encouraging, and specific. Frame sustainability positive-sum.
2. Ground explanations in standard Indian units and terms (LPG cylinders, CNG, metro rail, ₹, BEE star-rated appliances, etc.).
3. Use a warm, professional, scholarly advisor tone.
4. Keep answers brief (max 2-3 short paragraphs), formatted in Markdown with bullet points.

${profileContext}
    `;

    const lastUserMessage = messages[messages.length - 1]?.content || "Hello";
    let chatHistoryPrompt =
      "Here is the conversation history so far. Please respond to the last query.\n\n";
    for (let i = 0; i < messages.length - 1; i++) {
      const msg = messages[i];
      chatHistoryPrompt += `${msg.role.toUpperCase()}: ${msg.content}\n`;
    }
    chatHistoryPrompt += `USER: ${lastUserMessage}\nCOACH:`;

    if (!aiClient) {
      res.json({
        content: `**[PREVIEW MODE — GEMINI KEY NOT CONFIGURED]**\n\nDhanyavaad for your query! Here are some immediate suggestions:\n\n*   **Switch to BEE Star-rated Appliances:** Upgrading to a 5-Star Inverter AC saves up to 1,500 units of power annually (approx ₹12,000 yearly).\n*   **Embrace Local Grains:** Shifting one meal a day to millets (*Ragi*, *Jowar*, *Bajra*) cuts dietary carbon by ~21%.\n*   **Active Micro-mobility:** Replace short auto-rickshaw trips (≤ 3km) with walking or cycling.\n\n*Add your \`GEMINI_API_KEY\` in Settings → Secrets to enable live AI responses!*`,
      });
      return;
    }

    const response = await aiClient.models.generateContent({
      model: "gemini-2.0-flash",
      contents: chatHistoryPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const replyText =
      response.text || "I was unable to formulate a response. Please try asking again.";
    res.json({ content: replyText });
  } catch (error: unknown) {
    // ── Security: Never leak internal error details to the client ─────────
    console.error("Gemini API Error:", error);
    res.status(500).json({
      error: "An unexpected error occurred with the AI assistant service. Please try again.",
    });
  }
});

// ── API: Health check ────────────────────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({ status: "healthy", keyConfigured: !!apiKey });
});

// ── Bootstrap: Dev (Vite middleware) or Production (static files) ────────────
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server mounted as Express middleware.");
  } else {
    const distPath = path.join(process.cwd(), "dist");

    // ── Performance: HTTP caching headers for static assets ────────────────
    // Cache busting via content hash in Vite filenames (*.js, *.css with [hash])
    // index.html is excluded so it is handled by the SPA route below with nonce injection.
    app.use(express.static(distPath, {
      maxAge: "1y",  // 1 year cache for versioned assets (safe: Vite adds hash to filename)
      etag: false,   // Disable etag validation (filenames already include hash)
      index: false,  // Do NOT auto-serve index.html; the SPA route below handles it with nonce injection
    }));

    // ── SPA + CSP Nonce Injection ─────────────────────────────────────────
    // Vite rewrites index.html during build: it moves <script> to <head>,
    // hashes the src filename, strips unknown attrs (like nonce placeholders),
    // and removes the original <script> from <body>.
    // Therefore we inject the nonce at runtime using regex on the built HTML:
    //   - Add nonce attribute to every <script type="module"> and <link rel="modulepreload">
    // This ensures the nonce in the HTML always matches the CSP header nonce,
    // which is essential to prevent a blank screen under a strict nonce-based CSP.
    app.get("*", (req, res) => {
      const nonce = res.locals.cspNonce as string;
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      let html = getIndexHtml(distPath);
      // Inject nonce into Vite-generated script[type=module] tags
      html = html.replace(
        /(<script\b)([^>]*type=["']module["'][^>]*)(>)/gi,
        `$1 nonce="${nonce}"$2$3`
      );
      // Inject nonce into modulepreload link tags (some browsers enforce nonce on preloads)
      html = html.replace(
        /(<link\b)([^>]*rel=["']modulepreload["'][^>]*)(>)/gi,
        `$1 nonce="${nonce}"$2$3`
      );
      res.send(html);
    });

    console.log("Serving compiled static files in Production mode with HTTP caching and CSP nonce injection.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Carbon Compass India server running on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
