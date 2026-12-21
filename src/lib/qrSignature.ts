import crypto from "node:crypto";

export interface QrCoreIdentityPayload {
  id: string;
  name: string;
  role: string;
  district: string;
  phone: string;
}

const DEV_FALLBACK_SECRET = "agronova-wb-dev-signing-key-v1";

function getQrSigningSecret(): { secret: string; keyMode: "prod" | "dev" } {
  const envSecret = process.env.AGRONOVA_QR_SECRET?.trim();
  if (envSecret) {
    return { secret: envSecret, keyMode: "prod" };
  }
  return { secret: DEV_FALLBACK_SECRET, keyMode: "dev" };
}

/**
 * Deterministic canonicalization sorting core identity fields:
 * id, name, role, district, phone
 */
export function canonicalizePayload(obj: Partial<QrCoreIdentityPayload> & { uid?: string; phoneMasked?: string }): string {
  const normalized: QrCoreIdentityPayload = {
    district: String(obj.district ?? "").trim(),
    id: String(obj.id ?? obj.uid ?? "").trim(),
    name: String(obj.name ?? "").trim(),
    phone: String(obj.phone ?? obj.phoneMasked ?? "").trim(),
    role: String(obj.role ?? "").trim(),
  };

  return JSON.stringify(normalized);
}

export function signIdentityPayload(
  payload: Partial<QrCoreIdentityPayload> & { uid?: string; phoneMasked?: string }
): { sig: string; keyMode: "prod" | "dev" } {
  const { secret, keyMode } = getQrSigningSecret();
  const canonical = canonicalizePayload(payload);
  const hmacHex = crypto
    .createHmac("sha256", secret)
    .update(canonical, "utf8")
    .digest("hex");

  return {
    sig: hmacHex.slice(0, 24),
    keyMode,
  };
}

export function verifyIdentityPayload(
  payload: Partial<QrCoreIdentityPayload> & { uid?: string; phoneMasked?: string },
  sig: string | undefined | null
): { valid: boolean; keyMode: "prod" | "dev" } {
  const { keyMode } = getQrSigningSecret();
  if (!sig || typeof sig !== "string" || sig.length !== 24) {
    return { valid: false, keyMode };
  }

  const expected = signIdentityPayload(payload).sig;
  try {
    const a = Buffer.from(expected, "utf8");
    const b = Buffer.from(sig, "utf8");
    if (a.length !== b.length) {
      return { valid: false, keyMode };
    }
    return {
      valid: crypto.timingSafeEqual(a, b),
      keyMode,
    };
  } catch {
    return { valid: false, keyMode };
  }
}
