import { NextRequest, NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";
import { generateAgroUid } from "@/lib/userIdentity";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { accessToken, role = "seller", name, district = "Purba Bardhaman", phone } = body as {
      accessToken?: string;
      role?: "seller" | "buyer";
      name?: string;
      district?: string;
      phone?: string;
    };

    if (!accessToken) {
      return NextResponse.json({ error: "Missing MSG91 access-token" }, { status: 400 });
    }

    const msg91Key = process.env.MSG91_AUTH_KEY;
    const clerkSecret = process.env.CLERK_SECRET_KEY;

    if (!msg91Key || !clerkSecret) {
      return NextResponse.json(
        {
          error: "MSG91_AUTH_KEY or CLERK_SECRET_KEY is not configured.",
          demoFallbackAvailable: true,
        },
        { status: 503 }
      );
    }

    // 1. Verify MSG91 Widget access-token
    const verifyRes = await fetch("https://control.msg91.com/api/v5/widget/verifyAccessToken", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        authkey: msg91Key,
        "access-token": accessToken,
      }),
    });

    const verifyJson = (await verifyRes.json()) as {
      type?: string;
      message?: string;
      data?: { mobile?: string };
    };

    if (!verifyRes.ok || verifyJson.type !== "success") {
      return NextResponse.json(
        { error: verifyJson.message || "MSG91 token verification failed" },
        { status: 401 }
      );
    }

    const rawPhone = verifyJson.data?.mobile || phone || "";
    const normalizedPhone = rawPhone.startsWith("+")
      ? rawPhone
      : rawPhone.startsWith("91")
        ? `+${rawPhone}`
        : `+91${rawPhone}`;

    // 2. Find or create user in Clerk
    const client = await clerkClient();
    const existingList = await client.users.getUserList({
      phoneNumber: [normalizedPhone],
      limit: 1,
    });

    const mappedRole = role === "buyer" ? "buyer" : "farmer";
    const agroUid = generateAgroUid(role === "buyer" ? "buyer" : "seller");

    let user = existingList.data[0];
    if (!user) {
      user = await client.users.createUser({
        phoneNumber: [normalizedPhone],
        firstName: name || (role === "buyer" ? "Verified Buyer" : "Krishak Partner"),
        publicMetadata: {
          role: mappedRole,
          agroUid,
          district,
        },
      });
    } else {
      await client.users.updateUserMetadata(user.id, {
        publicMetadata: {
          ...user.publicMetadata,
          role: mappedRole,
          agroUid: (user.publicMetadata?.agroUid as string) || agroUid,
          district,
        },
      });
    }

    // 3. Issue Clerk signInToken (strategy: ticket)
    const signInToken = await client.signInTokens.createSignInToken({
      userId: user.id,
      expiresInSeconds: 300,
    });

    return NextResponse.json({
      ok: true,
      token: signInToken.token,
      userId: user.id,
      agroUid: (user.publicMetadata?.agroUid as string) || agroUid,
      role: mappedRole,
    });
  } catch (err) {
    console.error("MSG91-Clerk bridge error:", err);
    return NextResponse.json(
      { error: "Internal authentication bridge error" },
      { status: 500 }
    );
  }
}
