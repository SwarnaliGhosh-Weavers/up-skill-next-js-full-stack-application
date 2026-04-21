// "server-only" ensures this module is never accidentally imported on the client.
// If a client component tries to import it, Next.js will throw a build error.
import "server-only";

// `cookies` from next/headers gives us read/write access to the request/response
// cookies on the server side — works in Server Components, Server Actions, and Route Handlers.
import { cookies } from "next/headers";

// Our own JWT helpers — sign/verify access & refresh tokens, and the UserPayload type
// that describes what we store inside the token (id, email, role).
import { verifyAccessToken, verifyRefreshToken, UserPayload } from "./auth";

const ACCESS_MAX_AGE  = 60 * 60 * 12;      // 12 hours  — short-lived for security
const REFRESH_MAX_AGE = 60 * 60 * 24 * 7;  // 7 days    — longer-lived for "remember me"

/**
 * setAuthCookies
 * Called after a successful login to store both tokens as httpOnly cookies.
 *
 * httpOnly  → JavaScript in the browser cannot read these cookies (XSS protection).
 * secure    → Only sent over HTTPS in production.
 * sameSite  → "lax" prevents the cookies from being sent on cross-site requests (CSRF protection).
 * path:"/"  → Cookie is available on every route.
 *
 * rememberMe controls whether the refreshToken persists across browser sessions (7d maxAge)
 * or expires when the browser is closed (no maxAge = session cookie).
 */
export async function setAuthCookies(
  accessToken: string,
  refreshToken: string,
  rememberMe = false
) {
  const cookieStore = await cookies();

  cookieStore.set("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ACCESS_MAX_AGE,
  });

  cookieStore.set("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(rememberMe ? { maxAge: REFRESH_MAX_AGE } : {}),
  });
}

/**
 * clearAuthCookies
 * Called on logout — deletes both cookies so the user is fully signed out.
 */
export async function clearAuthCookies() {
  const cookieStore = await cookies();
  cookieStore.delete("accessToken");
  cookieStore.delete("refreshToken");
}

/**
 * getSessionUser
 * Reads the accessToken cookie and verifies it.
 * Returns the decoded payload (id, email, role) if valid, or null if missing/expired.
 *
 * Used by server actions and route handlers to know WHO is making the request.
 */
export async function getSessionUser(): Promise<UserPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;
  if (!token) return null;
  try {
    return verifyAccessToken(token);
  } catch {
    // Token is expired or tampered — treat as unauthenticated
    return null;
  }
}

/**
 * getRefreshToken
 * Reads the raw refreshToken cookie value.
 * Used by the /api/auth/refresh route to issue a new accessToken.
 */
export async function getRefreshToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get("refreshToken")?.value ?? null;
}

/**
 * verifyRefreshSession
 * Reads and verifies the refreshToken cookie.
 * Returns the decoded payload if valid, or null if missing/expired.
 *
 * Used by the refresh route to confirm the refresh token is legitimate
 * before issuing a new access token.
 */
export async function verifyRefreshSession(): Promise<UserPayload | null> {
  const token = await getRefreshToken();
  if (!token) return null;
  try {
    return verifyRefreshToken(token);
  } catch {
    return null;
  }
}
