// Unit conversions. DB stores canonical metric (kg / cm); the UI converts at the
// edge so users can think in lb + ft/in or kg + cm.

export type UnitSystem = "metric" | "imperial";

export const KG_PER_LB = 0.45359237;
export const CM_PER_IN = 2.54;

export const kgToLb = (kg: number) => kg / KG_PER_LB;
export const lbToKg = (lb: number) => lb * KG_PER_LB;
export const cmToIn = (cm: number) => cm / CM_PER_IN;
export const inToCm = (inches: number) => inches * CM_PER_IN;

// cm -> { feet, inches } for display.
export function cmToFeetInches(cm: number): { ft: number; in: number } {
  const totalIn = Math.round(cmToIn(cm));
  return { ft: Math.floor(totalIn / 12), in: totalIn % 12 };
}

export function feetInchesToCm(ft: number, inches: number): number {
  return inToCm(ft * 12 + inches);
}
