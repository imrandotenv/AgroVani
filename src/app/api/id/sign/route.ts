import { NextRequest, NextResponse } from "next/server";
import { signIdentityPayload } from "@/lib/qrSignature";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      id?: string;
      uid?: string;
      name?: string;
      role?: string;
      district?: string;
      phone?: string;
      phoneMasked?: string;
    };

    const id = String(body.id ?? body.uid ?? "").trim();
    const name = String(body.name ?? "").trim();
    const role = String(body.role ?? "").trim();
    const district = String(body.district ?? "").trim();
    const phone = String(body.phone ?? body.phoneMasked ?? "").trim();

    if (!id || !name || (role !== "seller" && role !== "buyer") || !district) {
      return NextResponse.json(
        { error: "Missing required identity fields (id, name, role, district)." },
        { status: 400 }
      );
    }

    const { sig, keyMode } = signIdentityPayload({
      id,
      name,
      role,
      district,
      phone,
    });

    return NextResponse.json({ sig, keyMode });
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }
}
