import { describe, it, expect, afterEach, vi } from "vitest";
import handler from "../api/stats.js";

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
  });
});
