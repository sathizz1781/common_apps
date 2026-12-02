import "server-only";
import { errors, jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { connectDatabase } from "@/lib/db";
import User from "@/models/User";

const COOKIE_NAME = "commonspace_session";
const SESSION_DURATION = 60 * 60 * 24 * 7;

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  status: "pending" | "active" | "suspended";
  allowedApps: string[];
};

function sessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("SESSION_SECRET must be set to a random value of at least 32 bytes.");
  }
  return new TextEncoder().encode(secret);
}

export async function createSession(userId: string) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION}s`)
    .sign(sessionSecret());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;

  let userId: string;
  try {
    const { payload } = await jwtVerify(token, sessionSecret(), {
      algorithms: ["HS256"],
    });
    if (!payload.sub) return null;
    userId = payload.sub;
  } catch (error) {
    if (error instanceof errors.JOSEError) return null;
    throw error;
  }

  await connectDatabase();
  const user = await User.findById(userId)
    .select("name email role status allowedApps")
    .lean();

  if (!user || user.status !== "active") return null;

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    allowedApps: user.allowedApps,
  };
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return null;
  return user;
}
