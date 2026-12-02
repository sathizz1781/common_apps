import {
  BarChart3,
  FolderKanban,
  Inbox,
  NotebookPen,
  type LucideProps,
} from "lucide-react";
import type { ComponentType } from "react";
import type { AppIconName } from "@/lib/apps";

const icons = {
  chart: BarChart3,
  folder: FolderKanban,
  inbox: Inbox,
  notes: NotebookPen,
} satisfies Record<AppIconName, ComponentType<LucideProps>>;

export function AppIcon({
  name,
  ...props
}: LucideProps & { name: AppIconName }) {
  const Icon = icons[name];
  return <Icon aria-hidden="true" {...props} />;
}
