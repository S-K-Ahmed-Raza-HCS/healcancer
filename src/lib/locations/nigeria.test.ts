import { describe, expect, it } from "vitest";
import {
  NIGERIA_STATES_AND_LGAS,
  NIGERIA_STATES,
  getNigeriaLgasForState,
  normalizeNigeriaState,
  normalizeNigeriaLga,
} from "./nigeria";

describe("Nigeria 36 States + FCT & 774 LGAs canonical dataset", () => {
  it("contains exactly 36 states + FCT (37 entries) and 774 unique LGAs", () => {
    expect(NIGERIA_STATES_AND_LGAS).toHaveLength(37);
    expect(NIGERIA_STATES).toHaveLength(37);

    let totalLgas = 0;
    for (const entry of NIGERIA_STATES_AND_LGAS) {
      expect(entry.lgas.length).toBeGreaterThan(0);
      expect(new Set(entry.lgas).size).toBe(entry.lgas.length);
      totalLgas += entry.lgas.length;
    }
    expect(totalLgas).toBe(774);
  });

  it("normalizes common Nigeria state and LGA aliases accurately", () => {
    expect(normalizeNigeriaState("abuja")).toBe("FCT");
    expect(normalizeNigeriaState("FCT Abuja")).toBe("FCT");
    expect(normalizeNigeriaState("Lagos State")).toBe("Lagos");
    expect(normalizeNigeriaState("Nassarawa")).toBe("Nasarawa");
    expect(normalizeNigeriaState("UnknownPlace")).toBeNull();

    expect(normalizeNigeriaLga("FCT", "amac")).toBe("Abuja Municipal Area Council (AMAC)");
    expect(normalizeNigeriaLga("Enugu", "nsukka lga")).toBe("Nsukka");
    expect(normalizeNigeriaLga("Lagos", "Nsukka")).toBeNull();
    expect(getNigeriaLgasForState("Bayelsa")).toHaveLength(8);
  });
});

