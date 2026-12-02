export const APP_ICONS = ["chart", "folder", "inbox", "notes"] as const;
export type AppIconName = (typeof APP_ICONS)[number];

export const APP_ACCENTS = ["lilac", "mint", "peach", "blue"] as const;
export type AppAccent = (typeof APP_ACCENTS)[number];

export const DEFAULT_APPS = [
  {
    slug: "analytics",
    name: "Analytics",
    description: "See your team's progress and the numbers behind it.",
    category: "INSIGHTS",
    icon: "chart",
    accent: "lilac",
    enabled: true,
    order: 1,
  },
  {
    slug: "projects",
    name: "Projects",
    description: "Keep plans, people, and next steps in one place.",
    category: "PLANNING",
    icon: "folder",
    accent: "mint",
    enabled: true,
    order: 2,
  },
  {
    slug: "inbox",
    name: "Team inbox",
    description: "A shared place for conversations that need a reply.",
    category: "COMMUNICATION",
    icon: "inbox",
    accent: "peach",
    enabled: true,
    order: 3,
  },
  {
    slug: "notes",
    name: "Notes",
    description: "Capture decisions and ideas worth coming back to.",
    category: "KNOWLEDGE",
    icon: "notes",
    accent: "blue",
    enabled: true,
    order: 4,
  },
] as const;
