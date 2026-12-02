import mongoose, { type InferSchemaType } from "mongoose";
import { APP_ACCENTS, APP_ICONS } from "@/lib/apps";

const appSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    icon: { type: String, enum: APP_ICONS, required: true },
    accent: { type: String, enum: APP_ACCENTS, required: true },
    enabled: { type: Boolean, default: true, required: true },
    order: { type: Number, required: true },
  },
  { timestamps: true },
);

export type AppDocument = InferSchemaType<typeof appSchema> & {
  _id: mongoose.Types.ObjectId;
};

const App = mongoose.models.App ?? mongoose.model("App", appSchema);
export default App;
