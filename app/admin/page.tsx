import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleHelp,
  LockKeyhole,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { Suspense } from "react";
import { updateAppStatus, updateUserAccess } from "@/app/admin/actions";
import { AppIcon } from "@/app/components/app-icon";
import { AppShell } from "@/app/components/app-shell";
import { getCurrentUser, type CurrentUser } from "@/lib/auth";
import { ensureDefaultApps } from "@/lib/app-registry";
import { APP_ACCENTS, APP_ICONS } from "@/lib/apps";
import type { AppAccent, AppIconName } from "@/lib/apps";
import App from "@/models/App";
import User from "@/models/User";

async function AdminContent({ admin }: { admin: CurrentUser }) {
  await ensureDefaultApps();
  const [apps, users] = await Promise.all([
    App.find().sort({ order: 1 }).lean(),
    User.find({ role: "user" })
      .select("name email status allowedApps createdAt")
      .sort({ createdAt: -1 })
      .lean(),
  ]);
  const activeUsers = users.filter((user) => user.status === "active").length;
  const pendingUsers = users.filter((user) => user.status === "pending").length;

  return (
    <AppShell user={admin}>
      <main className="admin-main">
        <Link className="admin-back-link" href="/"><ArrowLeft size={14} /> Back to workspace</Link>
        <section className="admin-intro">
          <div className="admin-intro-copy">
            <span className="eyebrow"><ShieldCheck size={14} /> WORKSPACE SETTINGS</span>
            <h1>Everything in good hands.</h1>
            <p>Set up your apps and give each person exactly the access they need.</p>
          </div>
          <div className="admin-shield"><ShieldCheck size={28} strokeWidth={1.5} /></div>
        </section>

        <section className="admin-stats" aria-label="Workspace account totals">
          <div className="stat-card">
            <span className="stat-label"><UsersRound size={15} /> TEAM MEMBERS</span>
            <strong>{users.length}</strong><span>registered accounts</span>
          </div>
          <div className="stat-card">
            <span className="stat-label"><Check size={15} /> ACTIVE MEMBERS</span>
            <strong>{activeUsers}</strong><span>approved for access</span>
          </div>
          <div className="stat-card">
            <span className="stat-label"><CircleHelp size={15} /> NEEDS REVIEW</span>
            <strong>{pendingUsers}</strong><span>waiting for your decision</span>
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div><span className="eyebrow">YOUR APP COLLECTION</span><h2>App settings</h2></div>
            <span className="admin-section-count">{apps.length} apps</span>
          </div>
          <div className="admin-app-list">
            {apps.map((app) => (
              <article className="admin-app-row" key={app.slug}>
                <div className={`app-icon app-icon-${safeAccent(app.accent)}`}>
                  <AppIcon name={safeIcon(app.icon)} size={19} />
                </div>
                <div className="admin-app-copy">
                  <h3>{app.name}</h3><span>{app.category} <span className="bullet-separator">·</span> {app.description}</span>
                </div>
                <form action={updateAppStatus.bind(null, app._id.toString())}>
                  <input type="hidden" name="enabled" value={String(!app.enabled)} />
                  <button
                    className={`status-toggle ${app.enabled ? "status-toggle-on" : ""}`}
                    type="submit"
                    aria-label={`${app.enabled ? "Disable" : "Enable"} ${app.name}`}
                  >
                    <span />
                  </button>
                </form>
                <span className={`status-label ${app.enabled ? "status-label-on" : ""}`}>
                  {app.enabled ? "Available" : "Disabled"}
                </span>
              </article>
            ))}
          </div>
        </section>

        <section className="admin-section team-section">
          <div className="admin-section-heading">
            <div><span className="eyebrow">PEOPLE &amp; PERMISSIONS</span><h2>Your team</h2></div>
            {pendingUsers > 0 && (
              <span className="pending-pill">{pendingUsers} awaiting approval</span>
            )}
          </div>
          {users.length ? (
            <div className="team-list">
              {users.map((user) => (
                <details className="team-member" key={user._id.toString()}>
                  <summary className="team-member-summary">
                    <div className="avatar">{nameInitials(user.name)}</div>
                    <div className="team-member-identity">
                      <strong>{user.name}</strong><span>{user.email}</span>
                    </div>
                    <span className={`member-status member-status-${user.status}`}>
                      <span />{statusLabel(user.status)}
                    </span>
                    <span className="member-app-count">
                      {user.allowedApps.length} {user.allowedApps.length === 1 ? "app" : "apps"}
                    </span>
                    <ChevronDown className="details-chevron" size={16} />
                  </summary>
                  <form
                    action={updateUserAccess.bind(null, user._id.toString())}
                    className="member-permissions"
                  >
                    <div className="permission-topline">
                      <div><LockKeyhole size={14} /> Account status</div>
                      <label className="status-select-label">
                        <span className="sr-only">Account status for {user.name}</span>
                        <select name="status" defaultValue={user.status}>
                          <option value="active">Approved — active</option>
                          <option value="pending">Pending review</option>
                          <option value="suspended">Suspended</option>
                        </select>
                      </label>
                    </div>
                    <div className="permission-apps-heading">
                      <span>APP ACCESS</span>
                      <small>Select the apps this member can use</small>
                    </div>
                    <div className="permission-apps">
                      {apps.filter((app) => app.enabled).map((app) => (
                        <label className="permission-app" key={app.slug}>
                          <input
                            defaultChecked={user.allowedApps.includes(app.slug)}
                            name="allowedApps"
                            type="checkbox"
                            value={app.slug}
                          />
                          <span className={`app-icon app-icon-${safeAccent(app.accent)}`}>
                            <AppIcon name={safeIcon(app.icon)} size={16} />
                          </span>
                          <span>{app.name}</span>
                        </label>
                      ))}
                      {!apps.some((app) => app.enabled) && (
                        <span className="no-apps-note">Enable an app above to grant access.</span>
                      )}
                    </div>
                    <div className="permissions-footer">
                      <span>New sign-ups start pending with no app access.</span>
                      <button className="button button-dark button-small" type="submit">
                        Save permissions <ArrowUpRight size={14} />
                      </button>
                    </div>
                  </form>
                </details>
              ))}
            </div>
          ) : (
            <div className="admin-empty">
              <UsersRound size={22} />
              <strong>No team members yet</strong>
              <span>When someone signs up, their account will appear here for approval.</span>
            </div>
          )}
        </section>

        <footer className="admin-footer">
          <span>Changes take effect immediately across the workspace.</span>
          <Link href="/"><span>Return to your apps</span> <ArrowUpRight size={14} /></Link>
        </footer>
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

function nameInitials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
}

function statusLabel(status: string) {
  if (status === "active") return "Active";
  if (status === "suspended") return "Suspended";
  return "Pending";
}

async function AdminGate() {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  if (user.role !== "admin") redirect("/");
  return <AdminContent admin={user} />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="page-loading">Opening workspace settings…</div>}>
      <AdminGate />
    </Suspense>
  );
}
