import type { ProfileRepository, SharePort } from "../application/ports";
import type { WorkProfile } from "../domain/calculator";
const KEY = "howmanytime.profile.v1";
function isProfile(v: unknown): v is WorkProfile {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    [
      "incomeCents",
      "workCostsCents",
      "fixedExpensesCents",
      "hoursPerWeek",
      "daysPerWeek",
      "commuteMinutesPerDay",
      "manualMonthlyHours",
    ].every((k) => typeof o[k] === "number" && Number.isFinite(o[k])) &&
    typeof o["useDisposable"] === "boolean" &&
    typeof o["includeCommute"] === "boolean" &&
    ["average", "exact", "payroll"].includes(String(o["basis"]))
  );
}
export class LocalProfileRepository implements ProfileRepository {
  load(): WorkProfile | null {
    try {
      const raw = localStorage.getItem(KEY);
      const v: unknown = raw ? JSON.parse(raw) : null;
      return isProfile(v) ? v : null;
    } catch {
      return null;
    }
  }
  save(profile: WorkProfile): boolean {
    try {
      localStorage.setItem(KEY, JSON.stringify(profile));
      return true;
    } catch {
      return false;
    }
  }
  clear(): void {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* unavailable storage */
    }
  }
}
export class BrowserShare implements SharePort {
  async share(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }
}
