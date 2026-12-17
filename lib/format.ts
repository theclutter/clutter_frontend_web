/** Display helpers. Prices are stored in kobo; dates are shown in Lagos time. */
const TZ = "Africa/Lagos";

export const formatNaira = (kobo: number | null | undefined) => `₦${Math.round((kobo ?? 0) / 100).toLocaleString("en-NG")}`;

/** Digits typed by the person -> kobo, or NaN. */
export function parseNaira(text: string) {
  const digits = text.replace(/[^\d]/g, "");
  return digits ? Number(digits) * 100 : Number.NaN;
}

export function groupDigits(text: string) {
  const digits = text.replace(/[^\d]/g, "").replace(/^0+(?=\d)/, "");
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function timeAgo(value: string | Date | null | undefined) {
  if (!value) return "";
  const seconds = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(value);
}

export function timeUntil(value: string | Date | null | undefined) {
  if (!value) return "";
  const ms = new Date(value).getTime() - Date.now();
  if (ms <= 0) return "now";
  const hours = Math.round(ms / 3_600_000);
  if (hours < 1) return "in under an hour";
  if (hours < 48) return `in ${hours} ${hours === 1 ? "hour" : "hours"}`;
  return `in ${Math.round(hours / 24)} days`;
}

export function formatDate(value: string | Date | null | undefined) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric", timeZone: TZ });
}

export function memberSince(value: string | null | undefined) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-NG", { month: "long", year: "numeric", timeZone: TZ });
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");

export const plural = (count: number, one: string, many = `${one}s`) => `${count.toLocaleString()} ${count === 1 ? one : many}`;
