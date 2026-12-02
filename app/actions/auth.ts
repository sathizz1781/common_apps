"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearSession, createSession } from "@/lib/auth";
import { connectDatabase } from "@/lib/db";
import User from "@/models/User";

export type AuthFormState = {
  error?: string;
  message?: string;
};

export async function signIn(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password || email.length > 254 || password.length > 72) {
    return { error: "Enter a valid email address and password." };
  }

  await connectDatabase();
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { error: "That email and password combination isn't recognised." };
  }
  if (user.status === "pending") {
    return { error: "Your account is waiting for administrator approval." };
  }
  if (user.status === "suspended") {
    return { error: "This account is currently disabled. Contact your administrator." };
  }

  await createSession(user._id.toString());
  revalidatePath("/", "layout");
  redirect("/");
}

export async function signUp(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (name.length < 2 || name.length > 80) {
    return { error: "Your name must be between 2 and 80 characters." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { error: "Enter a valid email address." };
  }
  if (password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
    return { error: "Choose a password between 12 and 72 bytes." };
  }

  await connectDatabase();
  const existingUser = await User.exists({ email });
  if (existingUser) {
    return { error: "An account with that email already exists. Try signing in." };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  try {
    await User.create({
      name,
      email,
      passwordHash,
      role: "user",
      status: "pending",
      allowedApps: [],
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return { error: "An account with that email already exists. Try signing in." };
    }
    throw error;
  }

  return {
    message: "Account created. Your administrator will review access and get you set up.",
  };
}

export async function signOut() {
  await clearSession();
  revalidatePath("/", "layout");
  redirect("/");
}
