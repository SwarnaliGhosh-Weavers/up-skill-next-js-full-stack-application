import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || "access-secret-change-in-prod";

const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "refresh-secret-change-in-prod";

export type Role = "customer" | "admin";

export interface UserPayload {
  id: string;
  email: string;
  role: Role;
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signAccessToken(payload: UserPayload): string {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: "12h" });
}

export function signRefreshToken(payload: UserPayload): string {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: "7d" });
}

export function verifyAccessToken(token: string): UserPayload {
  return jwt.verify(token, ACCESS_SECRET) as UserPayload;
}

export function verifyRefreshToken(token: string): UserPayload {
  return jwt.verify(token, REFRESH_SECRET) as UserPayload;
}
