"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { connectDatabase } from "@/lib/db";
import App from "@/models/App";
import User from "@/models/User";

async function requireAdministrator() {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "admin") {
    redirect("/signin");
  }
  return currentUser;
}

export async function updateUserAccess(userId: string, formData: FormData) {
  await requireAdministrator();
  if (!mongoose.isValidObjectId(userId)) throw new Error("Invalid user ID.");

  const status = String(formData.get("status") ?? "");
  if (!["active", "pending", "suspended"].includes(status)) {
    throw new Error("Invalid account status.");
  }

  await connectDatabase();
  const permittedApps = await App.find({ enabled: true }).distinct("slug");
  const selectedApps = formData
    .getAll("allowedApps")
    .map(String)
    .filter((slug) => permittedApps.includes(slug));

  const result = await User.updateOne(
    { _id: userId, role: "user" },
    { $set: { status, allowedApps: [...new Set(selectedApps)] } },
    { runValidators: true },
  );
  if (result.matchedCount === 0) {
    throw new Error("The selected user could not be updated.");
  }

  revalidatePath("/", "layout");
}

export async function updateAppStatus(appId: string, formData: FormData) {
  await requireAdministrator();
  if (!mongoose.isValidObjectId(appId)) throw new Error("Invalid app ID.");

  const enabledValue = String(formData.get("enabled") ?? "");
  if (enabledValue !== "true" && enabledValue !== "false") {
    throw new Error("Invalid app status.");
  }

  await connectDatabase();
  const result = await App.updateOne(
    { _id: appId },
    { $set: { enabled: enabledValue === "true" } },
  );
  if (result.matchedCount === 0) {
    throw new Error("The selected app could not be updated.");
  }

  revalidatePath("/", "layout");
}
