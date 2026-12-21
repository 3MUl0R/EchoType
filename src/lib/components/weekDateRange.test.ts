import { afterEach, describe, expect, it, vi } from "vitest";
import { getWeekDateRange } from "./weekDateRange.js";

describe("dashboard week in local time", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  // Run with TZ=America/Toronto to exercise both clock changes.
  it.each([
    ["2026-03-02T23:30", "2026-03-02", "2026-03-08"],
    ["2026-11-01T23:30", "2026-10-26", "2026-11-01"],
    ["2026-01-01T00:15", "2025-12-29", "2026-01-04"],
  ])("includes the Monday and Sunday around %s", (now, from, to) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(now));
    expect(getWeekDateRange()).toEqual({ from, to });
  });
});
