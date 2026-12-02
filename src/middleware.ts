import { NextResponse } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isAdminRoute = createRouteMatcher(["/admin(.*)"]);

const hasClerkKeys =
  Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
  Boolean(process.env.CLERK_SECRET_KEY) &&
  !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.includes("your_clerk");

const handler = hasClerkKeys
  ? clerkMiddleware(async (auth, req) => {
      if (isAdminRoute(req)) {
        const session = await auth();
        if (!session.userId) {
          return NextResponse.redirect(new URL("/?auth=required", req.url));
        }
        const role = (session.sessionClaims?.metadata as { role?: string } | undefined)?.role;
        if (role !== "admin" && role !== "fpo_admin") {
          return NextResponse.redirect(new URL("/workspace", req.url));
        }
      }
    })
  : function fallbackMiddleware() {
      return NextResponse.next();
    };

export default handler;

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
