import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import handler, {
  isValidEmail,
  sanitizeHeaderValue,
  isPlainObject,
  getClientIp,
  isAllowedOrigin,
  checkInMemoryRateLimit,
  resetRateLimitBuckets,
} from "../api/contact.js";

function createMockRes() {
  const headers = {};
  return {
    statusCode: 200,
    headers,
    body: null,
    setHeader(key, value) {
      headers[key.toLowerCase()] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

function createPostReq(body, headerOverrides = {}) {
  return {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "https://tushar-singh.com",
      "x-real-ip": "203.0.113.10",
      ...headerOverrides,
    },
    body,
  };
}

describe("api/contact helpers", () => {
  it("validates strict emails and rejects mailto injection / control chars", () => {
    expect(isValidEmail("tushar@example.com")).toBe(true);
    expect(isValidEmail("user.name+tag@sub.domain.co")).toBe(true);
    expect(isValidEmail("evil@example.com?bcc=victim@example.com")).toBe(false);
    expect(isValidEmail("a&b@example.com")).toBe(false);
    expect(isValidEmail("bad..email@example.com")).toBe(false);
    expect(isValidEmail("line\r\nbreak@example.com")).toBe(false);
    expect(isValidEmail("no-domain")).toBe(false);
    expect(isValidEmail(123)).toBe(false);
  });

  it("strips control characters from header values", () => {
    expect(sanitizeHeaderValue("Alice\r\nBcc: evil@test.com\x00")).toBe("Alice Bcc: evil@test.com");
  });

  it("checks plain objects properly", () => {
    expect(isPlainObject({ a: 1 })).toBe(true);
    expect(isPlainObject(null)).toBe(false);
    expect(isPlainObject([])).toBe(false);
    expect(isPlainObject("str")).toBe(false);
  });

  it("prefers x-vercel-forwarded-for over x-real-ip and x-forwarded-for", () => {
    expect(
      getClientIp({
        headers: {
          "x-vercel-forwarded-for": "198.51.100.9, 10.0.0.1",
          "x-real-ip": "198.51.100.5",
          "x-forwarded-for": "1.2.3.4",
        },
      })
    ).toBe("198.51.100.9");

    expect(
      getClientIp({
        headers: {
          "x-real-ip": "198.51.100.5",
          "x-forwarded-for": "1.2.3.4, 5.6.7.8",
        },
      })
    ).toBe("198.51.100.5");
  });

  it("validates IP candidates with net.isIP and rejects invalid or oversized values", () => {
    expect(
      getClientIp({
        headers: {
          "x-vercel-forwarded-for": "not-an-ip",
          "x-real-ip": "2001:db8::1",
        },
      })
    ).toBe("2001:db8::1");

    expect(
      getClientIp({
        headers: {
          "x-vercel-forwarded-for": "1".repeat(60),
          "x-real-ip": "spoofed:header:value",
          "x-forwarded-for": "invalid, 203.0.113.42",
        },
      })
    ).toBe("203.0.113.42");

    expect(
      getClientIp({
        headers: {
          "x-vercel-forwarded-for": "invalid",
          "x-real-ip": "also-invalid",
        },
        socket: { remoteAddress: "not-valid" },
      })
    ).toBe("unknown");
  });

  it("enforces Origin allowlist", () => {
    expect(isAllowedOrigin({ headers: { origin: "https://tushar-singh.com" } })).toBe(true);
    expect(isAllowedOrigin({ headers: { origin: "https://portfolio-abc123.vercel.app" } })).toBe(true);
    expect(isAllowedOrigin({ headers: { origin: "http://localhost:5173" } })).toBe(true);
    expect(isAllowedOrigin({ headers: { origin: "https://evil.example.com" } })).toBe(false);
  });

  it("rejects localhost, missing origin, and arbitrary preview origins in Vercel production", () => {
    const prevVercelEnv = process.env.VERCEL_ENV;
    const prevVercelUrl = process.env.VERCEL_URL;
    try {
      process.env.VERCEL_ENV = "production";
      delete process.env.VERCEL_URL;

      expect(isAllowedOrigin({ headers: { origin: "https://tushar-singh.com" } })).toBe(true);
      expect(isAllowedOrigin({ headers: { origin: "http://localhost:5173" } })).toBe(false);
      expect(isAllowedOrigin({ headers: { origin: "http://127.0.0.1:3000" } })).toBe(false);
      expect(isAllowedOrigin({ headers: { origin: "https://portfolio-abc123.vercel.app" } })).toBe(false);
      expect(isAllowedOrigin({ headers: {} })).toBe(false);

      process.env.VERCEL_URL = "portfolio-deploy123.vercel.app";
      expect(isAllowedOrigin({ headers: { origin: "https://portfolio-deploy123.vercel.app" } })).toBe(true);
    } finally {
      if (prevVercelEnv === undefined) delete process.env.VERCEL_ENV;
      else process.env.VERCEL_ENV = prevVercelEnv;
      if (prevVercelUrl === undefined) delete process.env.VERCEL_URL;
      else process.env.VERCEL_URL = prevVercelUrl;
    }
  });

  it("rate limits after 5 requests in window", () => {
    resetRateLimitBuckets();
    for (let i = 0; i < 5; i += 1) {
      expect(checkInMemoryRateLimit("10.0.0.1", 1000).allowed).toBe(true);
    }
    const blocked = checkInMemoryRateLimit("10.0.0.1", 2000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });
});

describe("api/contact handler", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    resetRateLimitBuckets();
    process.env = { ...originalEnv, RESEND_API_KEY: "test-key" };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("rejects non-POST methods with 405 and no-store header", async () => {
    const res = createMockRes();
    await handler({ method: "GET", headers: {} }, res);
    expect(res.statusCode).toBe(405);
    expect(res.headers["allow"]).toBe("POST");
    expect(res.headers["cache-control"]).toBe("no-store");
  });

  it("rejects non-JSON Content-Type with 415", async () => {
    const res = createMockRes();
    await handler(
      createPostReq("name=a", { "content-type": "text/plain" }),
      res
    );
    expect(res.statusCode).toBe(415);
  });

  it("rejects oversized requests with 413 based on Content-Length or body size", async () => {
    const resHeader = createMockRes();
    await handler(
      createPostReq(
        { name: "Test", email: "test@example.com", message: "Hi" },
        { "content-length": String(20 * 1024) }
      ),
      resHeader
    );
    expect(resHeader.statusCode).toBe(413);

    const resString = createMockRes();
    await handler(createPostReq("x".repeat(17 * 1024)), resString);
    expect(resString.statusCode).toBe(413);

    const resObject = createMockRes();
    await handler(
      createPostReq({ name: "Test", email: "test@example.com", message: "a".repeat(17 * 1024) }),
      resObject
    );
    expect(resObject.statusCode).toBe(413);
  });

  it("returns 503 when TURNSTILE_REQUIRED=true and TURNSTILE_SECRET_KEY is missing", async () => {
    process.env.TURNSTILE_REQUIRED = "true";
    delete process.env.TURNSTILE_SECRET_KEY;
    vi.spyOn(console, "error").mockImplementation(() => {});

    const res = createMockRes();
    await handler(
      createPostReq({ name: "Jane", email: "jane@example.com", message: "Hello" }),
      res
    );
    expect(res.statusCode).toBe(503);
  });

  it("rejects disallowed Origin with 403", async () => {
    const res = createMockRes();
    await handler(
      createPostReq(
        { name: "Test", email: "test@example.com", message: "Hi" },
        { origin: "https://attacker.example.com" }
      ),
      res
    );
    expect(res.statusCode).toBe(403);
  });

  it("rejects non-plain-object JSON body and non-string fields with 400", async () => {
    const res1 = createMockRes();
    await handler(createPostReq(["not", "an", "object"]), res1);
    expect(res1.statusCode).toBe(400);

    const res2 = createMockRes();
    await handler(
      createPostReq({ name: { nested: true }, email: "a@b.com", message: "hi" }),
      res2
    );
    expect(res2.statusCode).toBe(400);
  });

  it("silently accepts honeypot submissions without calling Resend", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const res = createMockRes();
    await handler(
      createPostReq({ name: "Bot", email: "bot@example.com", message: "Spam", honey: "http://spam" }),
      res
    );
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ ok: true });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("does not leak RESEND_API_KEY name when missing", async () => {
    delete process.env.RESEND_API_KEY;
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = createMockRes();
    await handler(
      createPostReq({ name: "Tushar", email: "user@example.com", message: "Hello" }),
      res
    );
    expect(res.statusCode).toBe(503);
    expect(res.body.error).not.toContain("RESEND_API_KEY");
  });

  it("encodes mailto href, sanitizes subject, passes timeout signal, and returns 200", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ id: "email_123" }),
    });

    const res = createMockRes();
    await handler(
      createPostReq({
        name: "Jane\r\nDoe",
        email: "jane+work@example.com",
        message: "Hello <b>world</b>",
      }),
      res
    );

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ ok: true });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    const [url, options] = fetchSpy.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(options.signal).toBeDefined();

    const payload = JSON.parse(options.body);
    expect(payload.subject).toBe("Portfolio enquiry from Jane Doe");
    expect(payload.html).toContain('href="mailto:jane%2Bwork%40example.com"');
    expect(payload.html).not.toContain("<b>world</b>");
  });

  it("sanitizes upstream Resend error messages", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 422,
      json: async () => ({ name: "validation_error", message: "Secret internal Resend quota detail" }),
    });

    const res = createMockRes();
    await handler(
      createPostReq({ name: "Jane", email: "jane@example.com", message: "Hello" }),
      res
    );
    expect(res.statusCode).toBe(502);
    expect(res.body.error).not.toContain("Secret internal Resend");
  });
});
