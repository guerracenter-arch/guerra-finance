import { DEMO_USER } from "@/lib/mock-data";
import type { UserProfile } from "@/types";

const DEMO_SESSION_KEY = "guerra_demo_session";

export function setDemoSession() {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    DEMO_SESSION_KEY,
    JSON.stringify({ user: DEMO_USER, expires: Date.now() + 86400000 * 7 })
  );
}

export function clearDemoSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(DEMO_SESSION_KEY);
}

export function getDemoSession(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (data.expires < Date.now()) {
      localStorage.removeItem(DEMO_SESSION_KEY);
      return null;
    }
    return data.user as UserProfile;
  } catch {
    return null;
  }
}

export function isDemoAuthenticated(): boolean {
  return getDemoSession() !== null;
}
