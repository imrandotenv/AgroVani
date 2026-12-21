import { NextRequest, NextResponse } from "next/server";
import { verifyIdentityPayload } from "@/lib/qrSignature";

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
      sig?: string;
      payload?: {
        id?: string;
        uid?: string;
        name?: string;
        role?: string;
        district?: string;
        phone?: string;
        phoneMasked?: string;
      };
    };

    const src = body.payload ?? body;
    const { valid, keyMode } = verifyIdentityPayload(
      {
        id: src.id ?? src.uid,
        name: src.name,
        role: src.role,
        district: src.district,
        phone: src.phone ?? src.phoneMasked,
      },
      body.sig
    );

    return NextResponse.json({ valid, keyMode });
  } catch {
    return NextResponse.json({ valid: false, keyMode: "dev" }, { status: 400 });
  }
}
