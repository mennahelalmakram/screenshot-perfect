import { describe, expect, it } from "vitest";
import { DEMO_SAMPLES, levelFromScore } from "@/lib/analysis";

describe("levelFromScore", () => {
  it("rates 12% as safe and 92% as high scam risk", () => {
    expect(levelFromScore(12)).toBe("safe");
    expect(levelFromScore(92)).toBe("danger");
  });

  it("switches level at 35 and 70", () => {
    expect(levelFromScore(34)).toBe("safe");
    expect(levelFromScore(35)).toBe("caution");
    expect(levelFromScore(69)).toBe("caution");
    expect(levelFromScore(70)).toBe("danger");
  });

  it("rates the demo samples as the brief describes them", () => {
    const levels = Object.fromEntries(
      DEMO_SAMPLES.map((s) => [s.key, levelFromScore(s.verdict.score)]),
    );
    expect(levels).toEqual({ bank: "danger", family: "safe", clone: "danger" });
  });
});
