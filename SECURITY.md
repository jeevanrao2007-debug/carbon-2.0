# Security Policy & Implementation Guide

Carbon Compass India implements comprehensive security measures following OWASP Top 10 recommendations and industry best practices.

## Table of Contents

1. [Attack Vector Mitigation](#attack-vector-mitigation)
2. [Implemented Security Headers](#implemented-security-headers)
3. [CSRF Protection](#csrf-protection)
4. [Content Security Policy (CSP)](#content-security-policy-csp)
5. [Input Validation & Sanitization](#input-validation--sanitization)
6. [Rate Limiting](#rate-limiting)
7. [Environment Configuration](#environment-configuration)
8. [Deployment Recommendations](#deployment-recommendations)

---

## Attack Vector Mitigation

### XSS (Cross-Site Scripting)

**Threats**: Attackers inject malicious JavaScript into user input, compromised dependencies, or inline scripts.

**Mitigations**:
- **CSP Nonce Policy**: All inline `<script>` and `<style>` tags require a unique per-request nonce value (base64, 16 bytes)
  - Server generates nonce on every request (secure random via `crypto.randomBytes()`)
  - Nonce embedded in CSP header: `script-src 'nonce-<nonce>'`
  - Vite template must inject nonce into inline scripts during build
  - Blocks unauthorized inline scripts even if CSP bypassed via injection

- **HTML Entity Escaping**: `sanitizeInput()` utility in `src/validation.ts` escapes HTML special chars
  - Converts `<`, `>`, `"`, `'`, `/` to entities (`&lt;`, `&gt;`, `&quot;`, `&#x27;`, `&#x2F;`)
  - Applied to all user-submitted text (quiz responses, coach questions, etc.)

- **Content-Type Validation**: `X-Content-Type-Options: nosniff` header
  - Prevents MIME type sniffing attacks
  - Forces browser to respect Content-Type declaration

### CSRF (Cross-Site Request Forgery)

**Threats**: Attacker tricks user into performing unintended actions (e.g., submitting AI coach requests from malicious site).

**Mitigations**:
- **CSRF Token Double-Submit Pattern**:
  - Server generates cryptographically secure token: `randomBytes(32).toString('hex')` (64-char hex string)
  - Token stored in-memory with creation timestamp (expires after 10 minutes)
  - Token single-use: deleted after validation (prevents replay attacks)
  - Client obtains token via `GET /api/csrf-token` before sending POST requests
  - Token must be included in `X-CSRF-Token` header on all POST requests to `/api/chat`
  - Server validates token: exists in store, not expired, matches request

- **SameSite Cookie Flag** (when cookies used for session):
  - Configure cookies with `SameSite=Strict` attribute (prevents cross-origin cookie submission)
  - Note: Current implementation uses CSRF tokens; add `SameSite` if sessions added

### Clickjacking

**Threats**: Attacker embeds app in hidden iframe and tricks user into clicking on it.

**Mitigations**:
- **X-Frame-Options Header**: Set to `DENY`
  - Prevents app from being embedded in any iframe (even same-origin)
  - Blocks UI redressing attacks

### MIME Type Sniffing

**Threats**: Browser guesses Content-Type from file content, bypassing security checks.

**Mitigations**:
- **X-Content-Type-Options: nosniff**
  - Forces browser to respect declared Content-Type
  - Prevents SVG or HTML files from being executed as JavaScript

### Referrer Leakage

**Threats**: User navigates to external link; referrer header leaks internal URL structure.

**Mitigations**:
- **Referrer-Policy: strict-origin-when-cross-origin**
  - Sends only scheme + domain (no path) for cross-origin requests
  - Full referrer only sent for same-origin navigation

### SQL Injection

**Threats**: App does not use SQL/databases currently. ✅ Not applicable.

**Future Mitigation** (when database added):
- Use parameterized queries / prepared statements (never string concatenation)
- Use ORM (Sequelize, Prisma, TypeORM) with built-in parameter binding
- Never execute user input as SQL

---

## Implemented Security Headers

All headers set via Express middleware in `server.ts`. Verified by `server.test.ts` assertions.

| Header | Value | Purpose |
|--------|-------|---------|
| `X-Content-Type-Options` | `nosniff` | Prevent MIME type sniffing |
| `X-Frame-Options` | `DENY` | Prevent clickjacking via iframe embedding |
| `X-XSS-Protection` | `1; mode=block` | Legacy browser XSS filter (fallback) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limit referrer leakage |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Force HTTPS (production only) |
| `Content-Security-Policy` | See CSP Section | Restrict resource loading + inline script execution |
| `Access-Control-Allow-Origin` | Whitelisted origins | CORS: Only allow configured domains |
| `Access-Control-Allow-Methods` | `GET, POST, OPTIONS` | CORS: Restrict HTTP methods |
| `Access-Control-Allow-Headers` | `Content-Type, X-CSRF-Token` | CORS: Allow CSRF token header |

---

## CSRF Protection

### How It Works

```
┌─────────────────────────────────────────────────────────┐
│ Client-Side (src/components/CoachView.tsx)              │
├─────────────────────────────────────────────────────────┤
│ 1. Component mounts: fetch('/api/csrf-token')           │
│ 2. Store csrfToken in state                             │
│ 3. On message send: POST /api/chat with headers:        │
│    - 'Content-Type': 'application/json'                 │
│    - 'X-CSRF-Token': csrfToken                          │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ Server-Side (server.ts)                                 │
├─────────────────────────────────────────────────────────┤
│ GET /api/csrf-token:                                    │
│ - Generate: randomBytes(32).toString('hex')             │
│ - Store: csrfTokenStore.set(token, {createdAt: now})   │
│ - Return: { csrfToken: token }                          │
│                                                          │
│ POST /api/chat:                                         │
│ - Extract: csrfToken from req.headers['x-csrf-token']  │
│ - Validate:                                             │
│   ✓ Token exists in csrfTokenStore                      │
│   ✓ Not expired (< 10 min old)                          │
│   ✓ Delete token (single-use)                           │
│ - If invalid → 403 Forbidden                            │
│ - If valid → Process request                            │
└─────────────────────────────────────────────────────────┘
```

### CSRF Token Lifecycle

| Stage | Timestamp | Action |
|-------|-----------|--------|
| **Generation** | `T+0` | Server creates token via `GET /api/csrf-token` |
| **Storage** | `T+0` | Token stored with `createdAt` timestamp |
| **Transmission** | `T+5s` | Client sends in `X-CSRF-Token` header |
| **Validation** | `T+5s` | Server checks: exists, not expired (< 10 min) |
| **Consumption** | `T+5s` | Token deleted from store (single-use) |
| **Expiry Cleanup** | `T+60min` | Old tokens auto-removed during next generation |

### Integration Example

See [src/components/CoachView.tsx](src/components/CoachView.tsx):
```tsx
// On component mount: fetch CSRF token
useEffect(() => {
  const fetchToken = async () => {
    const res = await fetch('/api/csrf-token');
    const data = await res.json();
    setCsrfToken(data.csrfToken);
  };
  fetchToken();
}, []);

// On chat message send: include CSRF token header
const response = await fetch('/api/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-CSRF-Token': csrfToken,  // ← CSRF token included
  },
  body: JSON.stringify({ messages, userProfile }),
});
```

---

## Content Security Policy (CSP)

### Policy Directive Breakdown

```
Content-Security-Policy:
  default-src 'self';                    // Only same-origin by default
  script-src 'self' 'nonce-<NONCE>';     // Inline scripts only with nonce
  style-src 'self' 'nonce-<NONCE>' https://fonts.googleapis.com;  // Inline styles with nonce
  font-src 'self' https://fonts.gstatic.com;  // Fonts from Google + same-origin
  img-src 'self' data:;                  // Images from same-origin + data URIs
  connect-src 'self' https://generativelanguage.googleapis.com;  // API calls to same-origin + Gemini
  frame-ancestors 'none';                // Cannot be embedded in iframe
```

### Nonce Generation & Injection

```ts
// server.ts: Generate unique nonce per request
app.use((req, res, next) => {
  res.locals.cspNonce = randomBytes(16).toString("base64");
  next();
});

// CSP header includes nonce
res.setHeader("Content-Security-Policy", `script-src 'self' 'nonce-${nonce}'`);

// In Vite template (index.html), inject nonce:
<script nonce="<%= htmlWebpackPlugin.options.nonce %>">
  // Inline scripts here are allowed
</script>
```

### CSP Benefits

| Benefit | Mechanism |
|---------|-----------|
| Blocks unauthorized inline scripts | Attacker cannot inject `<script>alert(1)</script>` — CSP rejects scripts without matching nonce |
| Prevents eval() execution | `script-src` policy blocks `eval()`, `Function()` constructor |
| Restricts external script loading | Only same-origin scripts loaded (no malicious CDNs) |
| Limits API endpoints | `connect-src` whitelist prevents data exfiltration to attacker servers |

---

## Input Validation & Sanitization

### Validation Strategy

All user input validated before use:
1. **Type Check**: Ensure correct JavaScript type (string, number, array)
2. **Enum Check**: If select field, verify against known valid values
3. **Range Check**: Numeric fields clamped to acceptable ranges
4. **Length Check**: String fields truncated to max length
5. **Sanitization**: HTML special chars escaped before output

### Validation Functions (src/validation.ts)

```ts
// Validates UserProfile object structure & field ranges
validateUserProfile(data: unknown): { success: boolean; data?: UserProfile; error?: string }

// Validates SimulatorState slider values (0-100%, 0-12, 0-5 kW)
validateSimulatorState(data: unknown): { success: boolean; data?: SimulatorState; error?: string }

// Type guards for TypeScript narrowing
isUserProfile(value: unknown): value is UserProfile
isSimulatorState(value: unknown): value is SimulatorState

// Numeric clamping utility
clampNumber(value: number, min: number, max: number): number

// HTML entity escaping for XSS prevention
sanitizeInput(input: string): string
```

### API Endpoint Validation (/api/chat)

```ts
// ✅ Messages array validation
if (!Array.isArray(messages) || messages.length === 0) → 400 Bad Request
if (messages.length > 50) → 400 Bad Request

// ✅ Message object validation (each message)
if (!msg.role || !['user', 'assistant'].includes(msg.role)) → 400 Bad Request
if (typeof msg.content !== 'string' || msg.content.length > 2000) → 400 Bad Request

// ✅ User profile sanitization
- transportDistance: clamped to 0-5000 km
- carbonFootprint: clamped to 0-100000 kg CO2e
- electricityBill: clamped to 0-100000 INR
- Enum fields (transportMode, dietType, etc.): accepted only if in known set
```

---

## Rate Limiting

### Sliding Window Rate Limiter

**Algorithm**: Tracks requests per IP address within 60-second window.

**Configuration**:
- **Limit**: 15 requests per 60 seconds per IP
- **Window**: 60,000 milliseconds (60 seconds)
- **Per**: Client IP (extracted from `X-Forwarded-For` header for proxy scenarios)

**Implementation** (server.ts):
```ts
const userRateLimits = new Map<string, { count: number; windowStart: number }>();

app.post("/api/chat", applyChatRateLimiter, async (req, res) => {
  const clientIp = req.socket.remoteAddress;
  const now = Date.now();

  if (now - rateLimitData.windowStart > 60000) {
    // Reset window
    userRateLimits.set(clientIp, { count: 1, windowStart: now });
  } else if (++rateLimitData.count > 15) {
    // Exceeded limit
    return res.status(429).json({ error: "Too Many Requests" });
  }
  // Process request
});
```

**Response on Limit Exceeded**:
```json
{
  "error": "Too Many Requests",
  "message": "Our security ledger indicates excessive AI Coach consultations. Please wait 1 minute before asking again."
}
```

### Future Enhancements

- **Redis Backend**: Replace in-memory Map with Redis for distributed rate limiting (multi-instance deployments)
- **Per-User Limiting**: Track by user ID instead of IP (after auth system added)
- **Dynamic Thresholds**: Different limits for different endpoints (e.g., `/api/chat` = 15/min, `/api/health` = unlimited)

---

## Environment Configuration

### Required Variables

Create a `.env` file in project root:

```env
# Port for Express server
PORT=3000

# Node environment
NODE_ENV=development

# Gemini API key for AI Coach
GEMINI_API_KEY=<your-gemini-key-here>

# Allowed CORS origins (comma-separated)
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

### Security Notes

- **Never commit `.env`** to version control (add to `.gitignore`)
- **Rotate `GEMINI_API_KEY`** periodically (at least quarterly)
- **Use environment secrets** in CI/CD (GitHub Actions → Secrets, Vercel → Environment Variables)
- **Production deployment**: Use system environment variables, not `.env` files

### Environment-Specific Behavior

| Setting | Development | Production |
|---------|-------------|------------|
| CSRF Token Expiry | 10 minutes | 10 minutes (same) |
| Rate Limit Window | 60 seconds, 15 req/IP | 60 seconds, 15 req/IP (same) |
| HSTS Header | Not sent | Max-age: 31536000 (1 year) |
| CSP Nonce | Generated per request | Generated per request (same) |
| Error Details | Full stack traces logged | Generic error message to client |
| Logging Level | DEBUG, INFO, WARN, ERROR | WARN, ERROR only |

---

## Deployment Recommendations

### Pre-Deployment Checklist

- [ ] All environment variables set in production (never hardcode secrets)
- [ ] HTTPS enabled (redirect HTTP → HTTPS)
- [ ] HSTS header active (1 year max-age)
- [ ] CSRF token validation working (test `/api/csrf-token` → POST `/api/chat`)
- [ ] Rate limiter tested (verify 429 response after 15 requests in 60 sec)
- [ ] CSP header validation (check no CSP violations in browser console)
- [ ] Security headers verified (use [securityheaders.com](https://securityheaders.com))

### Hosting Platforms

#### Vercel (Recommended for simplicity)

```bash
# Deploy Express server to Vercel Serverless Functions
vercel deploy --prod

# Set environment variables in Vercel dashboard
# Project Settings → Environment Variables
```

**Security considerations**:
- HTTPS automatic (*.vercel.app domain)
- Environment variables protected (not accessible in client)
- CORS origin whitelist adjusted for deployment domain

#### Self-Hosted (AWS EC2 / DigitalOcean)

```bash
# Install Node.js 18+ and npm
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs

# Clone repository and install
git clone <repo-url>
cd carbon-compass-india
npm install

# Build production bundle
npm run build

# Start server with process manager (PM2)
npm install -g pm2
pm2 start server.ts --name "carbon-compass"
pm2 save
```

**Security hardening**:
- Configure firewall: Allow only ports 80 (HTTP), 443 (HTTPS), 22 (SSH)
- Set up SSL certificate (Let's Encrypt via Certbot)
- Enable UFW: `sudo ufw enable`
- Regular security updates: `sudo apt update && sudo apt upgrade`
- Monitor logs: `pm2 logs carbon-compass`

### Rate Limiting in Production

In-memory rate limiter sufficient for single-instance deployments. For load-balanced / multi-instance:

```bash
# Option 1: Use Redis (recommended for scale)
npm install redis

# Option 2: Use third-party service (Cloudflare, AWS WAF)
# Configure firewall rules for DDoS mitigation
```

---

## Security Audit Checklist

Use this to audit security posture regularly (quarterly minimum):

- [ ] All security headers present: run `curl -I https://yourapp.com` and verify all headers
- [ ] CSP violations: Check browser DevTools → Console for CSP errors
- [ ] CSRF tokens working: POST `/api/chat` without token should fail with 403
- [ ] Rate limiting active: Send 16+ requests to `/api/chat` in 60 sec, verify 429 responses
- [ ] Input validation: Try XSS payload (`<img src=x onerror=alert(1)>`) in quiz, verify sanitized
- [ ] Dependency vulnerabilities: Run `npm audit` and patch critical/high issues
- [ ] Error messages: Verify no sensitive details leaked (stack traces, file paths, API errors)
- [ ] Database queries** (if added): Verify parameterized queries, no string concatenation
- [ ] SSL certificate**: Verify certificate validity (not expired, correct domain, trusted CA)
- [ ] Access logs**: Check for suspicious patterns (scanning, brute-force, etc.)

---

## Incident Response

### If Security Issue Discovered

1. **Immediately disable** affected functionality (remove API endpoint, disable feature flag)
2. **Notify users** via email/in-app: brief description + mitigation steps
3. **Log incident**: Document timeline, affected data, root cause analysis
4. **Patch code**: Fix vulnerability, add regression test
5. **Deploy patch**: Push fix to production ASAP
6. **Monitor**: Watch for exploitation attempts in logs

### Responsible Disclosure

If third party finds vulnerability:
- Create private security advisory (GitHub → Security → Report)
- Provide 90-day window for patch before public disclosure
- Credit researcher in release notes (if they consent)

---

## References & Further Reading

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP Cheat Sheets](https://cheatsheetseries.owasp.org/)
- [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)
- [HTTP Security Headers](https://securityheaders.com)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)

---

**Last Updated**: 2025-01-02
**Maintainer**: Carbon Compass India Team
**Status**: ✅ Security hardening phase complete (Phase 4 of 5)
