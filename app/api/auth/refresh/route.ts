import { NextRequest, NextResponse } from "next/server";
import { signAccessToken, signRefreshToken } from "@/lib/auth";
import { verifyRefreshSession, setAuthCookies } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { getMessages } from "@/lib/i18n";

export async function POST(req: NextRequest) {
  const lang = req.headers.get("accept-language");
  const m = getMessages(lang);

  try {
    const payload = await verifyRefreshSession();
    if (!payload) {
      return NextResponse.json({ message: m.auth.invalidOrExpiredToken }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(payload.id);
    if (!user) {
      return NextResponse.json({ message: m.auth.userNotFound }, { status: 401 });
    }

    // Rotate tokens
    const newPayload = { id: user._id.toString(), email: user.email, role: user.role };
    const newAccessToken = signAccessToken(newPayload);
    const newRefreshToken = signRefreshToken(newPayload);

    user.refreshToken = newRefreshToken;
    await user.save();

    // Set new httpOnly cookies
    await setAuthCookies(newAccessToken, newRefreshToken);

    return NextResponse.json({ message: m.auth.tokensRefreshed });
  } catch {
    return NextResponse.json({ message: m.server.internalError }, { status: 500 });
  }
}
