import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  Layers3,
  LockKeyhole,
  Sparkles,
} from "lucide-react";
import { Suspense } from "react";
import { AppIcon } from "@/app/components/app-icon";
import { AppShell } from "@/app/components/app-shell";
import { getCurrentUser } from "@/lib/auth";
import { ensureDefaultApps } from "@/lib/app-registry";
import App from "@/models/App";
import type { AppIconName } from "@/lib/apps";
import { APP_ACCENTS, APP_ICONS } from "@/lib/apps";
import type { AppAccent } from "@/lib/apps";
import type { AppDocument } from "@/models/App";

type WorkspaceApp = Pick<
  AppDocument,
  "_id" | "slug" | "name" | "description" | "category" | "icon" | "accent"
>;

async function HomeContent() {
  const user = await getCurrentUser();

  if (!user) {
    return <LandingPage />;
  }

  await ensureDefaultApps();

  const applications = (await App.find({ enabled: true }).sort({ order: 1 }).lean()) as WorkspaceApp[];
  const availableApps =
    user.role === "admin"
      ? applications
      : applications.filter((app) => user.allowedApps.includes(app.slug));

  return (
    <AppShell user={user}>
      <main className="workspace-main">
        <div className="welcome-banner">
          <div className="welcome-copy">
            <span className="eyebrow"><Sparkles size={14} /> YOUR WORKSPACE</span>
            <h1>Good things happen when everything works together.</h1>
            <p>
              One home for your team&apos;s tools. Pick up where you left off
              and keep the important work moving.
            </p>
          </div>
          <div className="welcome-art" aria-hidden="true">
            <div className="art-ring art-ring-one" />
            <div className="art-ring art-ring-two" />
            <Layers3 size={76} strokeWidth={1.1} />
            <span className="art-dot art-dot-one" />
            <span className="art-dot art-dot-two" />
          </div>
          <span className="welcome-label">ONE SPACE. ALL YOUR WORK.</span>
        </div>

        <div className="section-heading">
          <div>
            <span className="eyebrow">YOUR TOOLKIT</span>
            <h2>Apps &amp; workspaces</h2>
          </div>
          <span className="subtle-count">
            {availableApps.length} {availableApps.length === 1 ? "app" : "apps"}{" "}
            available
          </span>
        </div>

        {availableApps.length ? (
          <div className="apps-grid">
            {availableApps.map((app) => (
              <Link className="app-card" href={`/apps/${app.slug}`} key={app.slug}>
                <div
                  className={`app-icon app-icon-${safeAccent(app.accent)}`}
                  aria-hidden="true"
                >
                  <AppIcon name={safeIcon(app.icon)} size={21} />
                </div>
                <span className="app-category">{app.category}</span>
                <h3>{app.name}</h3>
                <p>{app.description}</p>
                <span className="app-card-link">
                  Open workspace <ArrowUpRight size={15} />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon"><LockKeyhole size={22} /></div>
            <h3>Your workspace is being prepared</h3>
            <p>
              An administrator needs to approve your account and choose which
              apps you can access.
            </p>
          </div>
        )}

        <div className="workspace-note">
          <span className="status-dot" />
          Your workspace is up to date
          <span className="note-divider" />
          Everything you need, all in one place
        </div>
      </main>
    </AppShell>
  );
}

function safeAccent(accent: string): AppAccent {
  return (APP_ACCENTS as readonly string[]).includes(accent)
    ? (accent as AppAccent)
    : "lilac";
}

function safeIcon(icon: string): AppIconName {
  return (APP_ICONS as readonly string[]).includes(icon)
    ? (icon as AppIconName)
    : "folder";
}

function LandingPage() {
  return (
    <main className="landing-page">
      <header className="landing-nav">
        <Link className="brand-lockup" href="/">
          <span className="brand-mark"><Layers3 size={19} /></span>
          <span>Common<span className="brand-light">space</span></span>
        </Link>
        <nav className="landing-actions" aria-label="Account">
          <Link className="nav-signin" href="/signin">Sign in</Link>
          <Link className="button button-dark button-small" href="/signup">
            Create an account <ArrowRight size={15} />
          </Link>
        </nav>
      </header>

      <section className="landing-hero">
        <div className="hero-copy">
          <span className="eyebrow hero-eyebrow">
            <span className="status-dot" /> A CALMER WAY TO GET WORK DONE
          </span>
          <h1>
            Your whole team,
            <br />
            <span>on the same page.</span>
          </h1>
          <p>
            A considered home for the tools your team uses every day. Less
            jumping around, more moving forward.
          </p>
          <div className="hero-actions">
            <Link className="button button-dark" href="/signup">
              Get started <ArrowRight size={16} />
            </Link>
            <Link className="hero-text-link" href="/signin">
              I already have an account <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="hero-footnote">
            <LockKeyhole size={13} /> Access is managed by your workspace admin
          </div>
        </div>

        <div className="hero-visual" aria-label="A preview of your connected apps">
          <div className="visual-glow" />
          <div className="visual-orbit orbit-outer" />
          <div className="visual-orbit orbit-inner" />
          <div className="visual-center">
            <span className="brand-mark brand-mark-large"><Layers3 size={25} /></span>
            <span>All together.</span>
          </div>
          <div className="floating-app floating-app-one">
            <span className="app-icon app-icon-lilac"><AppIcon name="chart" size={18} /></span>
            <span><strong>Analytics</strong><small>See the whole picture</small></span>
          </div>
          <div className="floating-app floating-app-two">
            <span className="app-icon app-icon-mint"><AppIcon name="folder" size={18} /></span>
            <span><strong>Projects</strong><small>Keep good work moving</small></span>
          </div>
          <div className="floating-app floating-app-three">
            <span className="app-icon app-icon-peach"><AppIcon name="inbox" size={18} /></span>
            <span><strong>Team inbox</strong><small>Nothing slips through</small></span>
          </div>
          <span className="visual-sparkle sparkle-one">✳</span>
          <span className="visual-sparkle sparkle-two">✳</span>
        </div>
      </section>

      <section className="landing-footer">
        <div>
          <span className="eyebrow">A BETTER KIND OF WORKSPACE</span>
          <p>One sign-in. A thoughtfully connected set of tools.</p>
        </div>
        <Link className="footer-link" href="/admin/signin">
          Workspace administrator? <span>Sign in here <ArrowUpRight size={13} /></span>
        </Link>
      </section>
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="page-loading">Making room for your work…</div>}>
      <HomeContent />
    </Suspense>
  );
}
