export type AgroRole = "seller" | "buyer";

export interface AgroUserIdentity {
  uid: string;
  name: string;
  role: AgroRole;
  district: string;
  phoneMasked: string;
  verified: boolean;
  joinedAt: string;
  authProvider?: "guest" | "msg91" | "clerk";
  sig?: string;
}

interface RegisteredUserRecord {
  phone10: string;
  user: AgroUserIdentity;
}

const AUTH_USER_KEY = "agronova_user";
const USERS_DB_KEY = "agronova_users_db";

function randomSixDigitAlphaNum(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

export function generateAgroUid(role: AgroRole): string {
  const prefix = role === "seller" ? "AN-SLR-WB" : "AN-BYR-WB";
  return `${prefix}-${randomSixDigitAlphaNum()}`;
}

export const INITIAL_SSR_IDENTITY: AgroUserIdentity = {
  uid: "AN-SLR-WB-842K9M",
  name: "Subhashis Mondal",
  role: "seller",
  district: "Purba Bardhaman",
  phoneMasked: "+91 98••• ••410",
  verified: false,
  joinedAt: "2026-03-14",
  authProvider: "guest",
};

export function createDefaultGuestIdentity(role: AgroRole = "seller"): AgroUserIdentity {
  return {
    uid: generateAgroUid(role),
    name: role === "seller" ? "Subhashis Mondal" : "Arjun Chatterjee",
    role,
    district: role === "seller" ? "Purba Bardhaman" : "Hooghly",
    phoneMasked: "+91 98••• ••410",
    verified: false,
    joinedAt: "2026-03-14",
    authProvider: "guest",
  };
}

export function loadAuthUser(): AgroUserIdentity | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_USER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AgroUserIdentity;
      if (parsed && parsed.uid && parsed.name && parsed.role) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

export function saveAuthUser(user: AgroUserIdentity | null): void {
  if (typeof window === "undefined") return;
  try {
    if (user) {
      window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(AUTH_USER_KEY);
    }
  } catch {
    // ignore
  }
}

export function loadUsersDb(): RegisteredUserRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(USERS_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as RegisteredUserRecord[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export function findRegisteredUserByPhone(phone10: string): AgroUserIdentity | null {
  const db = loadUsersDb();
  const match = db.find((r) => r.phone10 === phone10);
  return match ? match.user : null;
}

export function registerUserInDb(user: AgroUserIdentity, phone10: string): void {
  if (typeof window === "undefined" || !phone10) return;
  try {
    const db = loadUsersDb().filter((r) => r.phone10 !== phone10);
    db.push({ phone10, user });
    window.localStorage.setItem(USERS_DB_KEY, JSON.stringify(db));
  } catch {
    // ignore
  }
}

export function encodeUserPayload(identity: AgroUserIdentity, sig?: string): string {
  const effectiveSig = sig ?? identity.sig;
  const payload: Record<string, unknown> = {
    uid: identity.uid,
    name: identity.name,
    role: identity.role,
    district: identity.district,
    phoneMasked: identity.phoneMasked,
    verified: identity.verified,
    joinedAt: identity.joinedAt,
  };
  if (effectiveSig) {
    payload.sig = effectiveSig;
  }
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeUserPayload(encoded: string): AgroUserIdentity | null {
  try {
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (padded.length % 4)) % 4;
    const base64 = padded + "=".repeat(padLen);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<AgroUserIdentity>;
    if (
      !parsed ||
      typeof parsed.uid !== "string" ||
      typeof parsed.name !== "string" ||
      (parsed.role !== "seller" && parsed.role !== "buyer") ||
      typeof parsed.district !== "string"
    ) {
      return null;
    }
    return {
      uid: parsed.uid,
      name: parsed.name,
      role: parsed.role,
      district: parsed.district,
      phoneMasked: parsed.phoneMasked || "+91 98••• ••000",
      verified: Boolean(parsed.verified),
      joinedAt: parsed.joinedAt || "2026-03-01",
      sig: typeof parsed.sig === "string" ? parsed.sig : undefined,
    };
  } catch {
    return null;
  }
}

export function getShortUid(uid: string): string {
  const parts = uid.split("-");
  return parts.length >= 4 ? `${parts[1]}-${parts[3]}` : uid.slice(0, 10);
}
