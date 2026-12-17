import { ApiError } from "@/lib/api/client";

/** Mirrors the API's password rule: 8+ characters with a letter and a number. */
export function passwordProblem(password: string) {
  if (password.length < 8) return "Use at least 8 characters";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return "Include at least one letter and one number";
  return null;
}

export const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim());

/** Per-field messages from a VALIDATION_ERROR response ({ path, message }[]). */
export function fieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError) || !Array.isArray(error.details)) return {};
  const result: Record<string, string> = {};
  for (const issue of error.details as { path?: string; message?: string }[]) {
    const key = (issue.path ?? "").split(".")[0] || "form";
    if (issue.message && !result[key]) result[key] = issue.message;
  }
  return result;
}

/** Nigerian mobile number -> +234XXXXXXXXXX, or null. */
export function normalisePhone(input: string) {
  const digits = input.replace(/\D/g, "");
  const local = digits.startsWith("234") ? digits.slice(3) : digits.startsWith("0") ? digits.slice(1) : digits;
  return /^[789][01]\d{8}$/.test(local) ? `+234${local}` : null;
}
