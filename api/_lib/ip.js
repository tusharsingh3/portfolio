/**
 * Extracts client IP from headers set by Vercel's edge proxy.
 * Falls back to socket remoteAddress for local development.
 */
export function getClientIp(req) {
  const realIp = req?.headers?.["x-real-ip"];
  if (typeof realIp === "string" && realIp.trim()) return realIp.trim();

  const vercelFwd = req?.headers?.["x-vercel-forwarded-for"];
  if (typeof vercelFwd === "string" && vercelFwd.trim()) {
    return vercelFwd.split(",")[0].trim();
  }

  const forwarded = req?.headers?.["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    const parts = forwarded.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1];
  }

  return req?.socket?.remoteAddress || "unknown";
}
