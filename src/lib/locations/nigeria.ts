import nigeriaData from "./nigeria_lgas.json";

export interface NigeriaStateEntry {
  state: string;
  lgas: string[];
}

export const NIGERIA_STATES_AND_LGAS: NigeriaStateEntry[] = nigeriaData as NigeriaStateEntry[];

export const NIGERIA_STATES: string[] = NIGERIA_STATES_AND_LGAS.map((s) => s.state);

export function getNigeriaLgasForState(stateName?: string | null): string[] {
  const canonical = normalizeNigeriaState(stateName);
  if (!canonical) return [];
  const found = NIGERIA_STATES_AND_LGAS.find((entry) => entry.state === canonical);
  return found ? found.lgas : [];
}

/**
 * Normalizes a Nigerian state string (handling aliases like "FCT Abuja", "Abuja", "Nassarawa", etc.)
 * to its canonical dataset name, or returns null if invalid.
 */
export function normalizeNigeriaState(input?: string | null): string | null {
  if (!input) return null;
  const cleaned = input.trim().toLowerCase().replace(/\s+state$/i, "").trim();
  if (!cleaned) return null;

  if (
    cleaned === "fct" ||
    cleaned === "fct abuja" ||
    cleaned === "abuja" ||
    cleaned === "federal capital territory" ||
    cleaned === "f.c.t" ||
    cleaned === "f.c.t."
  ) {
    return "FCT";
  }
  if (cleaned === "nassarawa") return "Nasarawa";
  if (cleaned === "plateau state") return "Plateau";

  const match = NIGERIA_STATES_AND_LGAS.find(
    (entry) => entry.state.toLowerCase() === cleaned
  );
  return match ? match.state : null;
}

/**
 * Normalizes a Nigerian LGA for a given state (or resolves case-insensitively), returning null if invalid.
 */
export function normalizeNigeriaLga(stateInput?: string | null, lgaInput?: string | null): string | null {
  const state = normalizeNigeriaState(stateInput);
  if (!state || !lgaInput) return null;
  const cleaned = lgaInput.trim().toLowerCase().replace(/\s+lga$/i, "").trim();
  if (!cleaned) return null;

  const lgas = getNigeriaLgasForState(state);
  if (state === "FCT" && (cleaned === "amac" || cleaned === "abuja municipal")) {
    return "Abuja Municipal Area Council (AMAC)";
  }

  const exact = lgas.find((lga) => lga.toLowerCase() === cleaned);
  if (exact) return exact;

  // Tolerate minor hyphen vs space difference (e.g. "Ajeromi Ifelodun" -> "Ajeromi-Ifelodun")
  const norm = (s: string) => s.toLowerCase().replace(/[-/]/g, " ").replace(/\s+/g, " ").trim();
  const normInput = norm(cleaned);
  const fuzzy = lgas.find((lga) => norm(lga) === normInput);
  return fuzzy || null;
}

