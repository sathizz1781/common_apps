import "server-only";
import { DEFAULT_APPS } from "@/lib/apps";
import { connectDatabase } from "@/lib/db";
import App from "@/models/App";

export async function ensureDefaultApps() {
  await connectDatabase();
  await App.bulkWrite(
    DEFAULT_APPS.map((app) => ({
      updateOne: {
        filter: { slug: app.slug },
        update: { $setOnInsert: app },
        upsert: true,
      },
    })),
  );
}
