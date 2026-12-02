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
}

const STORAGE_KEY = "agronova_user_identity_v1";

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
  verified: true,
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
    verified: true,
    joinedAt: "2026-03-14",
    authProvider: "guest",
  };
}

export function loadStoredIdentity(): AgroUserIdentity {
  if (typeof window === "undefined") {
    return createDefaultGuestIdentity("seller");
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AgroUserIdentity;
      if (parsed && parsed.uid && parsed.name && parsed.role) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  const initial = createDefaultGuestIdentity("seller");
  saveStoredIdentity(initial);
  return initial;
}

export function saveStoredIdentity(identity: AgroUserIdentity): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(identity));
  } catch {
    // ignore storage errors
  }
}

export function encodeUserPayload(identity: AgroUserIdentity): string {
  const payload = {
    uid: identity.uid,
    name: identity.name,
    role: identity.role,
    district: identity.district,
    phoneMasked: identity.phoneMasked,
    verified: identity.verified,
    joinedAt: identity.joinedAt,
  };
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
    };
  } catch {
    return null;
  }
}

export function getShortUid(uid: string): string {
  const parts = uid.split("-");
  return parts.length >= 4 ? `${parts[1]}-${parts[3]}` : uid.slice(0, 10);
}
