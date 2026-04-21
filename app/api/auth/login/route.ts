import { NextRequest, NextResponse } from "next/server";
import { comparePassword, signAccessToken, signRefreshToken } from "@/lib/auth";
import { setAuthCookies } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { getMessages } from "@/lib/i18n";
import { loginSchema } from "@/lib/schemas";

export async function POST(req: NextRequest) {
  const lang = req.headers.get("accept-language");
  const m = getMessages(lang);

  try {
    await connectDB();
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: m.validation.emailPasswordRequired, errors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const { email, password } = parsed.data;

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ message: m.auth.invalidCredentials }, { status: 401 });
    }

    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ message: m.auth.invalidCredentials }, { status: 401 });
    }

    const payload = { id: user._id.toString(), email: user.email, role: user.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    user.refreshToken = refreshToken;
    await user.save();

    // Set httpOnly cookies
    await setAuthCookies(accessToken, refreshToken);

    return NextResponse.json({
      message: m.auth.loginSuccessful,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch {
    return NextResponse.json({ message: m.server.internalError }, { status: 500 });
  }
}
