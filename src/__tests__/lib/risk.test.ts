import { describe, it, expect } from "vitest";
import { getRiskConfig, getRiskColor } from "@/lib/risk";

describe("Risk utilities", () => {
  it("maps scores to Low, Moderate, High, and Critical", () => {
    expect(getRiskConfig(0).label).toBe("Low Risk");
    expect(getRiskConfig(30).label).toBe("Low Risk");
    expect(getRiskConfig(31).label).toBe("Moderate");
    expect(getRiskConfig(60).label).toBe("Moderate");
    expect(getRiskConfig(61).label).toBe("High Risk");
    expect(getRiskConfig(80).label).toBe("High Risk");
    expect(getRiskConfig(81).label).toBe("Critical");
  });

  it("returns matching hex color via getRiskColor", () => {
    expect(getRiskColor(15)).toBe("#22c55e");
    expect(getRiskColor(50)).toBe("#eab308");
    expect(getRiskColor(75)).toBe("#f97316");
    expect(getRiskColor(95)).toBe("#ef4444");
  });
});
