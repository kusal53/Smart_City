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

