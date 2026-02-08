export const ALLOWED_STATES = ["AL", "KY", "MA", "MN", "NJ", "NV", "OR", "SC", "TX", "WA"] as const;

export function isEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

// simple phone validation (digits >= 10)
export function isPhone(v: string) {
  const digits = v.replace(/[^\d]/g, "");
  return digits.length >= 10;
}

export function required(v: unknown) {
  if (typeof v === "string") return v.trim().length > 0;
  if (typeof v === "boolean") return v === true;
  return v !== null && v !== undefined;
}
