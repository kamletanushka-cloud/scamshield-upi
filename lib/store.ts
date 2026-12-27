export type SavedCheck = {
  id: string;
  text: string;
  score: number;
  verdict: string;
  flags: string[];
  at: string;
};

export type Complaint = {
  id: string;
  reference: string;
  category: string;
  description: string;
  upiId: string;
  phone: string;
  amount: string;
  incidentDate: string;
  channel: string;
  moneyLost: string;
  score: number;
  verdict: string;
  flags: string[];
  status: "Registered";
  at: string;
};

const CHECKS_KEY = "scamshield-checks-v2";
const COMPLAINTS_KEY = "scamshield-complaints-v1";
const DRAFT_KEY = "scamshield-complaint-draft";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full/blocked */ }
}

export function loadChecks(): SavedCheck[] {
  const current = read<SavedCheck[]>(CHECKS_KEY, []);
  if (current.length) return current;
  // Migrate v1 history so earlier searches are not lost.
  const legacy = read<Array<{ id: string; text: string; score: number; verdict: string; at: string }>>("scamshield-history", []);
  return legacy.map((c) => ({ ...c, flags: [] }));
}

export function saveCheck(check: SavedCheck): SavedCheck[] {
  const next = [check, ...loadChecks()].slice(0, 50);
  write(CHECKS_KEY, next);
  return next;
}

export function deleteCheck(id: string): SavedCheck[] {
  const next = loadChecks().filter((c) => c.id !== id);
  write(CHECKS_KEY, next);
  return next;
}

export function clearChecks() {
  write(CHECKS_KEY, []);
  try { localStorage.removeItem("scamshield-history"); } catch { /* ignore */ }
}

export function loadComplaints(): Complaint[] {
  return read<Complaint[]>(COMPLAINTS_KEY, []);
}

export function saveComplaint(complaint: Complaint): Complaint[] {
  const next = [complaint, ...loadComplaints()];
  write(COMPLAINTS_KEY, next);
  return next;
}

export function deleteComplaint(id: string): Complaint[] {
  const next = loadComplaints().filter((c) => c.id !== id);
  write(COMPLAINTS_KEY, next);
  return next;
}

export function makeReference(): string {
  const year = new Date().getFullYear();
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return "SS-" + year + "-" + suffix;
}

export function setComplaintDraft(text: string) {
  try { localStorage.setItem(DRAFT_KEY, text); } catch { /* ignore */ }
}

export function takeComplaintDraft(): string {
  try {
    const value = localStorage.getItem(DRAFT_KEY) || "";
    localStorage.removeItem(DRAFT_KEY);
    return value;
  } catch {
    return "";
  }
}
