/* global process */
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const RATE_BUCKETS = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  if (RATE_BUCKETS.size > 1000) {
    for (const [k, entry] of RATE_BUCKETS.entries()) {
      if (now >= entry.resetAt) RATE_BUCKETS.delete(k);
    }
  }
  const existing = RATE_BUCKETS.get(ip);
  if (!existing || now >= existing.resetAt) {
    RATE_BUCKETS.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (existing.count >= RATE_MAX_REQUESTS) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) };
  }
  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const forwarded = req.headers?.["x-forwarded-for"];
  const clientIp =
    (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : null) ||
    req.socket?.remoteAddress ||
    "unknown";
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    res.setHeader("Retry-After", String(rate.retryAfterSec));
    return res.status(429).json({
      error: "Too many messages sent recently. Please try again in a few minutes.",
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Invalid JSON body" });
    }
  }

  const { name = "", email = "", message = "", honey = "" } = body || {};

  // Silently accept honeypot bot submissions
  if (honey) {
    return res.status(200).json({ ok: true });
  }

  const cleanName = String(name).trim();
  const cleanEmail = String(email).trim();
  const cleanMessage = String(message).trim();

  if (!cleanName || !cleanEmail || !cleanMessage) {
    return res.status(400).json({ error: "Name, email, and message are required." });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }

  if (cleanName.length > 120 || cleanEmail.length > 200 || cleanMessage.length > 5000) {
    return res.status(400).json({ error: "Input exceeds maximum allowed length." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "Contact service is not configured yet (missing RESEND_API_KEY).",
    });
  }

  const toEmail = process.env.CONTACT_TO_EMAIL || "ts1644941@gmail.com";
  const fromEmail = process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>";

  const esc = (str) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const safeName = esc(cleanName);
  const safeEmail = esc(cleanEmail);
  const safeMessage = esc(cleanMessage).replace(/\r?\n/g, "<br />");
  const receivedAt = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
  const replyHref = `mailto:${encodeURIComponent(cleanEmail)}?subject=${encodeURIComponent(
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
              <td style="padding:6px 0;"><a href="mailto:${safeEmail}" style="color:#fbbf24;text-decoration:none;">${safeEmail}</a></td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#a1a1aa;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;">Received</td>
              <td style="padding:6px 0;color:#e4e4e7;">${esc(receivedAt)} IST</td>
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

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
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
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      return res.status(502).json({
        error: errData.message || "Email provider rejected the request.",
      });
    }

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ error: "Failed to reach email provider." });
  }
}
