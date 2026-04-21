import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { getMessages } from "@/lib/i18n";
import { registerSchema } from "@/lib/schemas";

export async function POST(req: NextRequest) {
  const lang = req.headers.get("accept-language");
  const m = getMessages(lang);

  try {
    await connectDB();
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: m.validation.nameEmailPasswordRequired, errors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const { name, email, password, role: userRole } = parsed.data;

    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { message: m.auth.emailAlreadyRegistered },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({ name, email, passwordHash, role: userRole });

    return NextResponse.json(
      {
        message: m.auth.registeredSuccessfully,
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ message: m.server.internalError }, { status: 500 });
  }
}
