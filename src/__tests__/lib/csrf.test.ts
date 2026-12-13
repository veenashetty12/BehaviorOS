import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { validateOrigin } from "@/lib/csrf";

function makeReq(method: string, headers: Record<string, string> = {}) {
  return new NextRequest("https://app.behavioros.com/api/habits", {
    method,
    headers,
  });
}

describe("CSRF validateOrigin (real module)", () => {
  it("allows safe methods (GET, HEAD, OPTIONS) without origin", () => {
    expect(validateOrigin(makeReq("GET"))).toBe(true);
    expect(validateOrigin(makeReq("HEAD"))).toBe(true);
    expect(validateOrigin(makeReq("OPTIONS"))).toBe(true);
  });

  it("allows same-origin POST requests", () => {
    expect(
      validateOrigin(
        makeReq("POST", {
          origin: "https://app.behavioros.com",
          host: "app.behavioros.com",
        })
      )
    ).toBe(true);
  });

  it("blocks cross-origin POST requests", () => {
    expect(
      validateOrigin(
        makeReq("POST", {
          origin: "https://evil.com",
          host: "app.behavioros.com",
        })
      )
    ).toBe(false);
  });

  it("allows localhost in development", () => {
    expect(
      validateOrigin(
        makeReq("POST", {
          origin: "http://evil.local",
          host: "localhost:3000",
        })
      )
    ).toBe(true);
  });

  it("validates referer when origin header is absent", () => {
    expect(
      validateOrigin(
        makeReq("DELETE", {
          referer: "https://app.behavioros.com/dashboard",
          host: "app.behavioros.com",
        })
      )
    ).toBe(true);

    expect(
      validateOrigin(
        makeReq("DELETE", {
          referer: "https://evil.com/phish",
          host: "app.behavioros.com",
        })
      )
    ).toBe(false);
  });

  it("blocks malformed origin URLs and requests missing both origin and referer", () => {
    expect(
      validateOrigin(
        makeReq("POST", {
          origin: "not-a-valid-url",
          host: "app.behavioros.com",
        })
      )
    ).toBe(false);
    expect(
      validateOrigin(
        makeReq("POST", {
          host: "app.behavioros.com",
        })
      )
    ).toBe(false);
  });
});
