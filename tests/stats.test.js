import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import handler, { resetStatsRateLimitBuckets } from "../api/stats.js";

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

describe("api/stats handler", () => {
  beforeEach(() => {
    resetStatsRateLimitBuckets();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("rejects non-GET requests with 405", async () => {
    const res = createMockRes();
    await handler({ method: "POST" }, res);
    expect(res.statusCode).toBe(405);
    expect(res.headers["allow"]).toBe("GET");
  });

  it("returns edge-cached npm downloads and GitHub stars with graceful fallback", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      if (String(url).includes("api.npmjs.org")) {
        return { ok: true, json: async () => ({ downloads: 420 }) };
      }
      return { ok: false, status: 403, json: async () => ({}) };
    });

    const res = createMockRes();
    await handler({ method: "GET" }, res);

    expect(res.statusCode).toBe(200);
    expect(res.headers["cache-control"]).toContain("s-maxage=3600");
    expect(res.body.npm.nexlogger).toBe(420);
    expect(res.body.npm.nexbase).toBe(420);
    expect(res.body.github["tusharsingh3/portfolio"]).toBeNull();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-ratelimit-limit"]).toBe("30");
  });

  it("rate limits excessive requests per IP with 429 and Retry-After", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: true, json: async () => ({ downloads: 1 }) });
    const req = { method: "GET", headers: { "x-real-ip": "203.0.113.50" } };
    for (let i = 0; i < 30; i++) {
      const res = createMockRes();
      await handler(req, res);
      expect(res.statusCode).toBe(200);
    }
    const blocked = createMockRes();
    await handler(req, blocked);
    expect(blocked.statusCode).toBe(429);
    expect(Number(blocked.headers["retry-after"])).toBeGreaterThan(0);
    expect(blocked.headers["x-ratelimit-remaining"]).toBe("0");
  });
});
