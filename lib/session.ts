import { cookies } from "next/headers";
import { getIronSession, SessionOptions } from "iron-session";

export type SessionData = {
  customerId?: string;
};

export const sessionOptions: SessionOptions = {
  password:
    process.env.SESSION_PASSWORD ??
    "dev-only-fallback-secret-please-change-me-at-least-32-chars",
  cookieName: "wb_portal_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  },
};

export async function getSession() {
  return getIronSession<SessionData>(cookies(), sessionOptions);
}
