"use server";

import { redirect } from "next/navigation";
import { comparePassword, signAccessToken, signRefreshToken } from "@/lib/auth";
import { setAuthCookies, clearAuthCookies } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export interface LoginState {
  error?: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role: "customer" | "admin";
  };
}

export async function loginAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = formData.get("email")?.toString().trim();
  const password = formData.get("password")?.toString();
  const rememberMe = formData.get("rememberMe") === "on";

  if (!email || !password) return { error: "Email and password are required." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 6) return { error: "Password must be at least 6 characters." };

  await connectDB();
  const dbUser = await User.findOne({ email });
  if (!dbUser) return { error: "Invalid credentials." };

  const valid = await comparePassword(password, dbUser.passwordHash);
  if (!valid) return { error: "Invalid credentials." };

  const payload = { id: dbUser._id.toString(), email: dbUser.email, role: dbUser.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  dbUser.refreshToken = refreshToken;
  await dbUser.save();

  await setAuthCookies(accessToken, refreshToken, rememberMe);

  return {
    user: {
      id: dbUser._id.toString(),
      name: dbUser.name,
      email: dbUser.email,
      role: dbUser.role,
    },
  };
}

export async function logoutAction() {
  await clearAuthCookies();
  redirect("/login");
}
