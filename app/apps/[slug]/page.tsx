import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check, Clock3, Layers3 } from "lucide-react";
import { Suspense } from "react";
import { AppIcon } from "@/app/components/app-icon";
import { AppShell } from "@/app/components/app-shell";
import { getCurrentUser } from "@/lib/auth";
import { ensureDefaultApps } from "@/lib/app-registry";
import { APP_ACCENTS, APP_ICONS } from "@/lib/apps";
import type { AppAccent, AppIconName } from "@/lib/apps";
import App from "@/models/App";

const appHighlights: Record<string, { heading: string; items: [string, string][] }> = {
  analytics: {
    heading: "Your team's pulse",
    items: [["Projects on track", "12"], ["Team members", "08"], ["Focus this week", "Make room for deep work"]],
  },
  projects: {
    heading: "Your team's next steps",
    items: [["Website refresh", "On track"], ["Customer interviews", "In progress"], ["Q4 planning", "Up next"]],
  },
  inbox: {
    heading: "A little breathing room",
    items: [["Waiting on a reply", "4 conversations"], ["Ready for your team", "7 new messages"], ["Resolved this week", "18 conversations"]],
  },
  notes: {
    heading: "Thoughts worth keeping",
    items: [["Team stand-up", "Today"], ["Product decisions", "Updated yesterday"], ["Ideas to explore", "6 notes"]],
  },
};

async function AppContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/signin");

  await ensureDefaultApps();
  const app = await App.findOne({ slug, enabled: true }).lean();
  if (!app) notFound();
  if (user.role !== "admin" && !user.allowedApps.includes(app.slug)) notFound();

  const highlights = appHighlights[app.slug] ?? {
    heading: `A fresh start in ${app.name}`,
    items: [["Your workspace", "Ready when you are"], ["Keep your team close", "Everything in one place"], ["Your next step", "Start exploring"]],
  };

  return (
    <AppShell user={user}>
      <main className="app-detail-main">
        <Link className="admin-back-link" href="/"><ArrowLeft size={14} /> All apps</Link>
        <section className={`app-detail-hero app-detail-hero-${safeAccent(app.accent)}`}>
          <div className={`app-icon app-icon-${safeAccent(app.accent)} app-detail-icon`}>
            <AppIcon name={safeIcon(app.icon)} size={27} />
          </div>
          <span className="eyebrow">{app.category}</span>
          <h1>{app.name}</h1>
          <p>{app.description}</p>
          <span className="app-detail-ready"><span className="status-dot" /> Your workspace is ready</span>
        </section>
        <section className="detail-content">
          <div className="detail-heading">
            <div><span className="eyebrow">YOUR WORKSPACE</span><h2>{highlights.heading}</h2></div>
            <span className="detail-date"><Clock3 size={14} /> Just for your team</span>
          </div>
          <div className="detail-cards">
            {highlights.items.map(([label, value], index) => (
              <article className="detail-card" key={label}>
                <span className={`detail-card-icon detail-card-icon-${index}`}>
                  {index === 0 ? <Check size={16} /> : index === 1 ? <Layers3 size={16} /> : <Clock3 size={16} />}
                </span>
                <span className="detail-card-label">{label}</span>
                <strong>{value}</strong>
                <span className="detail-card-footnote">Shared with your workspace <ArrowUpRight size={12} /></span>
              </article>
            ))}
          </div>
          <div className="detail-placeholder">
            <div className="detail-placeholder-icon"><Layers3 size={20} /></div>
            <strong>A good place to get started</strong>
            <p>This app lives right alongside the rest of your workspace. Your team&apos;s tools and future features will be built here.</p>
          </div>
        </section>
      </main>
    </AppShell>
  );
}

function safeAccent(accent: string): AppAccent {
  return (APP_ACCENTS as readonly string[]).includes(accent) ? (accent as AppAccent) : "lilac";
}

function safeIcon(icon: string): AppIconName {
  return (APP_ICONS as readonly string[]).includes(icon) ? (icon as AppIconName) : "folder";
}

export default function NestedAppPage({
  params,
}: PageProps<"/apps/[slug]">) {
  return (
    <Suspense fallback={<div className="page-loading">Opening your app…</div>}>
      <AppContent params={params} />
    </Suspense>
  );
}
