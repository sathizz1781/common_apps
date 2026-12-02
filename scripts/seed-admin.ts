import bcrypt from "bcryptjs";
import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import App from "../models/App";
import User from "../models/User";
import { DEFAULT_APPS } from "../lib/apps";

loadEnvConfig(process.cwd());

async function seedAdmin() {
  const uri = process.env.MONGODB_URI;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!uri) throw new Error("Set MONGODB_URI before creating the administrator.");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Set ADMIN_EMAIL to a valid email address.");
  }
  if (!password || password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("ADMIN_PASSWORD must be between 12 and 72 bytes.");
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });

  try {
    const existing = await User.findOne({ email }).select("+passwordHash");
    if (existing) {
      throw new Error("An account already uses ADMIN_EMAIL. No changes were made.");
    }

    await App.bulkWrite(
      DEFAULT_APPS.map((app) => ({
        updateOne: {
          filter: { slug: app.slug },
          update: { $setOnInsert: app },
          upsert: true,
        },
      })),
    );

    await User.create({
      name: "Workspace Admin",
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: "admin",
      status: "active",
      allowedApps: [],
    });

    console.log(`Administrator created for ${email}.`);
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Administrator setup failed.");
  process.exitCode = 1;
});
