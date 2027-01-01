import { isIP } from "node:net";

const MAX_IP_LENGTH = 45;

function normalizeIp(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_IP_LENGTH) return "";
  return isIP(trimmed) ? trimmed : "";
}

/**
 * Extracts and validates client IP from headers set by Vercel's edge proxy.
 * Prefers x-vercel-forwarded-for, falls back to socket remoteAddress for local dev.
 */
export function getClientIp(req) {
  const vercelFwd = req?.headers?.["x-vercel-forwarded-for"];
  if (typeof vercelFwd === "string" && vercelFwd.trim()) {
    const first = normalizeIp(vercelFwd.split(",")[0]);
    if (first) return first;
  }

  const realIp = normalizeIp(req?.headers?.["x-real-ip"]);
  if (realIp) return realIp;

  const forwarded = req?.headers?.["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    const parts = forwarded.split(",").map((s) => s.trim()).filter(Boolean);
    for (let i = parts.length - 1; i >= 0; i -= 1) {
      const candidate = normalizeIp(parts[i]);
      if (candidate) return candidate;
    }
  }

  const socketIp = normalizeIp(req?.socket?.remoteAddress);
  if (socketIp) return socketIp;

  return "unknown";
}
