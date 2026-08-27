import { Construction, Droplets, Zap, Trash2, Lightbulb, MoreHorizontal } from "lucide-react";

const API = "/api";

export const CATEGORIES = [
  { key: "road", label: "Road", icon: Construction },
  { key: "water", label: "Water", icon: Droplets },
  { key: "power", label: "Power", icon: Zap },
  { key: "waste", label: "Waste", icon: Trash2 },
  { key: "lighting", label: "Lighting", icon: Lightbulb },
  { key: "others", label: "Others", icon: MoreHorizontal },
];

export const STATUSES = [
  { key: "pending", label: "Pending" },
  { key: "in_progress", label: "In Progress" },
  { key: "resolved", label: "Resolved" },
];

export function categoryOf(key) {
  return CATEGORIES.find((c) => c.key === key) || CATEGORIES[CATEGORIES.length - 1];
}

export function statusLabel(key) {
  const status = STATUSES.find((s) => s.key === key);
  return status ? status.label : key;
}

// An account has to be reachable, so sign-ups are limited to mailboxes at well-known
// providers. This is what stops throwaway addresses like 123@123.com. Ward officers and
// staff sign up on their institutional domain instead, which the suffixes below cover.
// The API enforces the same rule; keep both lists in step with api/lib/http.php.
const EMAIL_PROVIDERS = [
  "gmail.com", "googlemail.com",
  "outlook.com", "outlook.in", "hotmail.com", "hotmail.co.uk", "live.com", "msn.com",
  "yahoo.com", "yahoo.co.in", "yahoo.co.uk", "ymail.com", "rocketmail.com",
  "icloud.com", "me.com", "mac.com",
  "proton.me", "protonmail.com", "pm.me",
  "aol.com", "gmx.com", "gmx.net", "mail.com", "zoho.com", "yandex.com",
  "tuta.com", "tutanota.com", "fastmail.com", "hey.com",
];

const EMAIL_DOMAIN_SUFFIXES = [".gov.np", ".edu.np", ".ac.np"];

// Returns the reason the address cannot be used to sign up, or "" when it is fine.
export function emailProblem(email) {
  const value = String(email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(value)) return "Enter a valid email address.";

  const domain = value.slice(value.lastIndexOf("@") + 1);
  if (EMAIL_PROVIDERS.includes(domain)) return "";
  if (EMAIL_DOMAIN_SUFFIXES.some((suffix) => domain.endsWith(suffix))) return "";

  return "Use an email address from a well-known provider, such as Gmail, Outlook, Yahoo or iCloud.";
}

// A person's name is letters, not digits. The API enforces the same rule; keep this
// in step with has_digit() in api/lib/http.php.
export function nameProblem(firstName, lastName) {
  if (/\d/.test(`${firstName}${lastName}`)) return "Your name cannot contain numbers.";
  return "";
}

// Mobile numbers are kept as typed, so spaces and dashes are fine, but the number
// itself has to be exactly ten digits. Matches valid_mobile() in api/lib/http.php.
export function mobileProblem(mobile) {
  if (String(mobile).replace(/\D/g, "").length !== 10) return "Enter a mobile number with exactly 10 digits.";
  return "";
}

