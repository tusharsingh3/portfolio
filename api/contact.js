import { isIP } from "node:net";
import { getClientIp } from "./_lib/ip.js";
export { getClientIp };

const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const MAX_RATE_BUCKETS = 1000;
const MAX_BODY_BYTES = 16 * 1024;
const MAX_IP_LENGTH = 45;
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 5000;
const MAX_TURNSTILE_TOKEN_LENGTH = 2048;
const RATE_BUCKETS = new Map();
let warnedMissingUpstash = false;
let warnedMissingTurnstile = false;

const DEFAULT_ALLOWED_ORIGINS = [
  "https://tushar-singh.com",
  "https://www.tushar-singh.com",
];

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_RE = /[\r\n\x00-\x1F\x7F]+/g;
const STRICT_EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export function sanitizeHeaderValue(str) {
  return String(str).replace(CONTROL_CHARS_RE, " ").replace(/\s+/g, " ").trim();
}

export function isValidEmail(email) {
  if (typeof email !== "string" || email.length > 200) return false;
  if (CONTROL_CHARS_RE.test(email)) return false;
  // Disallow mailto query/delimiter injection chars even though some are valid in quoted RFC local parts
  if (/[?&=<>"',;\\]/.test(email)) return false;
  if (email.includes("..")) return false;
  return STRICT_EMAIL_RE.test(email);
}

export function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function isAllowedOrigin(req) {
  const originHeader = req.headers?.origin;
  const refererHeader = req.headers?.referer;
  const rawOrigin =
    typeof originHeader === "string" && originHeader.trim()
      ? originHeader.trim()
      : typeof refererHeader === "string" && refererHeader.trim()
        ? (() => {
            try {
              return new URL(refererHeader).origin;
            } catch {
              return "";
            }
          })()
        : "";

  // Allow requests without Origin/Referer only in non-production environments (e.g. local CLI tests)
  const isProd = process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production";
  if (!rawOrigin) {
    return !isProd;
  }

  let parsed;
  try {
    parsed = new URL(rawOrigin);
  } catch {
    return false;
  }

  const extraOrigins = (process.env.CONTACT_ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const allowlist = new Set([...DEFAULT_ALLOWED_ORIGINS, ...extraOrigins]);
  if (allowlist.has(parsed.origin)) return true;

  // Allow the exact Vercel deployment URL if configured
  const vercelUrl = process.env.VERCEL_URL?.trim().toLowerCase();
  if (parsed.protocol === "https:" && vercelUrl && parsed.hostname.toLowerCase() === vercelUrl) {
    return true;
  }

  // Allow Vercel preview deployments and local development only outside production
  if (process.env.VERCEL_ENV !== "production") {
    if (parsed.protocol === "https:" && /^portfolio-[a-z0-9-]+\.vercel\.app$/i.test(parsed.hostname)) {
      return true;
    }

    if (
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") &&
      (parsed.protocol === "http:" || parsed.protocol === "https:")
    ) {
      return true;
    }
  }

  return false;
}

export function checkInMemoryRateLimit(ip, now = Date.now()) {
  // Prune expired entries first
  if (RATE_BUCKETS.size >= MAX_RATE_BUCKETS) {
    for (const [k, entry] of RATE_BUCKETS.entries()) {
      if (now >= entry.resetAt) RATE_BUCKETS.delete(k);
    }
  }

  const existing = RATE_BUCKETS.get(ip);
  if (!existing || now >= existing.resetAt) {
    // Hard cap: evict oldest inserted entry if still full
    if (!existing && RATE_BUCKETS.size >= MAX_RATE_BUCKETS) {
      const oldestKey = RATE_BUCKETS.keys().next().value;
      if (oldestKey !== undefined) RATE_BUCKETS.delete(oldestKey);
    }
    RATE_BUCKETS.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= RATE_MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export function resetRateLimitBuckets() {
  RATE_BUCKETS.clear();
}

const RATE_LIMIT_LUA = `
local c = redis.call('INCR', KEYS[1])
if c == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
local ttl = redis.call('PTTL', KEYS[1])
if ttl < 0 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end
return {c, ttl}
`.trim();

async function checkDistributedRateLimit(ip) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    if (process.env.NODE_ENV === "production" && !warnedMissingUpstash) {
      warnedMissingUpstash = true;
      console.warn("[contact] UPSTASH_REDIS_REST_URL/TOKEN not configured; falling back to per-instance rate limiter");
    }
    return checkInMemoryRateLimit(ip);
  }

  try {
    const key = `portfolio:contact:rl:${ip}`;
    const res = await fetch(`${url.replace(/\/$/, "")}/eval`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([RATE_LIMIT_LUA, 1, key, String(RATE_WINDOW_MS)]),
      signal: AbortSignal.timeout(3000),
    });

    if (!res.ok) {
      console.warn("[contact] distributed rate limit non-OK response:", res.status);
      return checkInMemoryRateLimit(ip);
    }
    const data = await res.json();
    const pair = Array.isArray(data?.result) ? data.result : [0, RATE_WINDOW_MS];
    const count = Number(pair[0] ?? 0);
    const pttl = Number(pair[1] ?? RATE_WINDOW_MS);

    if (count > RATE_MAX_REQUESTS) {
      return { allowed: false, retryAfterSec: Math.max(1, Math.ceil(pttl / 1000)) };
    }
    return { allowed: true, retryAfterSec: 0 };
  } catch (err) {
    console.error("[contact] distributed rate limit fallback:", err?.message || err);
    return checkInMemoryRateLimit(ip);
  }
}

async function verifyTurnstile(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.TURNSTILE_REQUIRED === "true") {
      console.error("[contact] TURNSTILE_SECRET_KEY not configured while TURNSTILE_REQUIRED=true");
      return { ok: false, skipped: false, unavailable: true };
    }
    if (process.env.NODE_ENV === "production" && !warnedMissingTurnstile) {
      warnedMissingTurnstile = true;
      console.warn("[contact] TURNSTILE_SECRET_KEY not configured; bot verification is disabled");
    }
    return { ok: true, skipped: true };
  }
  if (!token || typeof token !== "string") return { ok: false, skipped: false };

  try {
    const form = new URLSearchParams();
    form.set("secret", secret);
    form.set("response", token);
    if (ip && ip !== "unknown") form.set("remoteip", ip);

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return { ok: false, skipped: false };
    const result = await res.json();
    return { ok: Boolean(result?.success), skipped: false };
  } catch (err) {
    console.error("[contact] turnstile verification error:", err?.message || err);
    return { ok: false, skipped: false };
  }
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const contentType = req.headers?.["content-type"] || "";
  if (typeof contentType !== "string" || !contentType.toLowerCase().includes("application/json")) {
    return res.status(415).json({ error: "Content-Type must be application/json." });
  }

  const rawContentLength = req.headers?.["content-length"];
  if (rawContentLength !== undefined) {
    const contentLength = Number(rawContentLength);
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      return res.status(413).json({ error: "Request body is too large." });
    }
  }

  if (!isAllowedOrigin(req)) {
    return res.status(403).json({ error: "Request origin is not permitted." });
  }

  const rawIp = getClientIp(req);
  const clientIp =
    typeof rawIp === "string" && rawIp.length <= MAX_IP_LENGTH && isIP(rawIp) ? rawIp : "unknown";
  const rate = await checkDistributedRateLimit(clientIp);
  if (!rate.allowed) {
    res.setHeader("Retry-After", String(rate.retryAfterSec));
    return res.status(429).json({
      error: "Too many messages sent recently. Please try again in a few minutes.",
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    if (Buffer.byteLength(body, "utf8") > MAX_BODY_BYTES) {
      return res.status(413).json({ error: "Request body is too large." });
    }
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Invalid JSON body." });
    }
  }

  if (!isPlainObject(body)) {
    return res.status(400).json({ error: "Request body must be a JSON object." });
  }

  try {
    if (Buffer.byteLength(JSON.stringify(body), "utf8") > MAX_BODY_BYTES) {
      return res.status(413).json({ error: "Request body is too large." });
    }
  } catch {
    return res.status(400).json({ error: "Invalid JSON body." });
  }

  const { name, email, message, honey = "", turnstileToken = "" } = body;

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof message !== "string" ||
    typeof honey !== "string" ||
    typeof turnstileToken !== "string"
  ) {
    return res.status(400).json({ error: "All fields must be strings." });
  }

  // Silently accept honeypot bot submissions
  if (honey.trim().length > 0) {
    return res.status(200).json({ ok: true });
  }

  // Enforce raw field length limits before regex sanitization/validation
  if (
    name.length > MAX_NAME_LENGTH ||
    email.length > MAX_EMAIL_LENGTH ||
    message.length > MAX_MESSAGE_LENGTH ||
    turnstileToken.length > MAX_TURNSTILE_TOKEN_LENGTH
  ) {
    return res.status(400).json({ error: "Input exceeds maximum allowed length." });
  }

  const cleanName = sanitizeHeaderValue(name);
  const cleanEmail = sanitizeHeaderValue(email);
  // eslint-disable-next-line no-control-regex
  const cleanMessage = message.replace(/\x00/g, "").trim();

  if (!cleanName || !cleanEmail || !cleanMessage) {
    return res.status(400).json({ error: "Name, email, and message are required." });
  }

  if (!isValidEmail(cleanEmail)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }

  const turnstile = await verifyTurnstile(turnstileToken, clientIp);
  if (turnstile.unavailable) {
    return res.status(503).json({ error: "Contact service is temporarily unavailable." });
  }
  if (!turnstile.ok) {
    return res.status(403).json({ error: "Verification failed. Please try again." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[contact] missing email provider configuration");
    return res.status(503).json({
      error: "Contact service is temporarily unavailable.",
    });
  }

  const toEmail = process.env.CONTACT_TO_EMAIL || "ts1644941@gmail.com";
  const fromEmail = process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>";

  const safeName = escapeHtml(cleanName);
  const safeEmail = escapeHtml(cleanEmail);
  const safeMessage = escapeHtml(cleanMessage).replace(/\r?\n/g, "<br />");
  const receivedAt = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
  const encodedEmail = encodeURIComponent(cleanEmail);
  const replyHref = `mailto:${encodedEmail}?subject=${encodeURIComponent(
    `Re: Portfolio enquiry from ${cleanName}`
  )}`;

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px 12px;background:#09090b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f4f4f5;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#141418;border:1px solid #27272a;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="padding:24px 28px;border-bottom:1px solid #27272a;background:#111115;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            <tr>
              <td style="width:36px;vertical-align:middle;">
                <div style="width:32px;height:32px;border-radius:999px;background:#f59e0b;color:#09090b;font-weight:700;font-size:12px;line-height:32px;text-align:center;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">TS</div>
              </td>
              <td style="vertical-align:middle;padding-left:10px;">
                <div style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#f59e0b;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">New Portfolio Enquiry</div>
                <div style="font-size:18px;font-weight:700;color:#fafafa;margin-top:2px;">${safeName}</div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:20px 28px 8px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;border-collapse:collapse;">
            <tr>
              <td style="padding:6px 0;color:#a1a1aa;width:88px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;">Email</td>
              <td style="padding:6px 0;"><a href="mailto:${encodedEmail}" style="color:#fbbf24;text-decoration:none;">${safeEmail}</a></td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#a1a1aa;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;">Received</td>
              <td style="padding:6px 0;color:#e4e4e7;">${escapeHtml(receivedAt)} IST</td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#a1a1aa;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;">Source</td>
              <td style="padding:6px 0;color:#e4e4e7;">tushar-singh.com</td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 28px 20px;">
          <div style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#a1a1aa;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;margin-bottom:8px;">Message</div>
          <div style="padding:16px 18px;background:#09090b;border:1px solid #27272a;border-radius:12px;font-size:14px;line-height:1.65;color:#f4f4f5;">${safeMessage}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:4px 28px 24px;">
          <a href="${replyHref}" style="display:inline-block;padding:11px 20px;border-radius:10px;background:#f59e0b;color:#09090b;font-size:13px;font-weight:700;text-decoration:none;">Reply to ${safeName} &rarr;</a>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 28px;border-top:1px solid #27272a;font-size:11px;color:#71717a;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">
          Sent via /api/contact on tushar-singh.com
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const payload = JSON.stringify({
    from: fromEmail,
    to: [toEmail],
    reply_to: cleanEmail,
    subject: `Portfolio enquiry from ${cleanName}`,
    html,
    text: [
      `Name: ${cleanName}`,
      `Email: ${cleanEmail}`,
      `Received: ${receivedAt} IST`,
      "",
      "Message:",
      cleanMessage,
    ].join("\n"),
  });

  const maxAttempts = 2;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: payload,
        signal: AbortSignal.timeout(10000),
      });

      if (response.ok) {
        return res.status(200).json({ ok: true });
      }

      const errBody = await response.json().catch(() => ({}));
      console.error("[contact] email provider error", {
        attempt,
        status: response.status,
        name: errBody?.name || "unknown",
      });

      if (response.status >= 500 && attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        continue;
      }

      return res.status(502).json({
        error: "Unable to deliver message right now. Please try again later.",
      });
    } catch (err) {
      console.error("[contact] email provider request failed", {
        attempt,
        name: err?.name || "Error",
        message: err?.message || "unknown",
      });
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        continue;
      }
      return res.status(502).json({
        error: "Unable to deliver message right now. Please try again later.",
      });
    }
  }
}
