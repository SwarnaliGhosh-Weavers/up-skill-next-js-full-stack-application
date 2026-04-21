import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken, Role } from "./auth";
import { getSessionUser } from "./session";

type Handler = (req: NextRequest, context: { user: ReturnType<typeof verifyAccessToken> }) => Promise<NextResponse>;

export function withAuth(handler: Handler, allowedRoles?: Role[]) {
  return async (req: NextRequest) => {
    // Try Authorization header first (Swagger/curl), then httpOnly cookie
    const authHeader = req.headers.get("authorization");
    let user;

    if (authHeader?.startsWith("Bearer ")) {
      try {
        user = verifyAccessToken(authHeader.slice(7));
      } catch {
        return NextResponse.json({ message: "Invalid or expired token" }, { status: 401 });
      }
    } else {
      user = await getSessionUser();
      if (!user) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
      }
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    return handler(req, { user });
  };
}
