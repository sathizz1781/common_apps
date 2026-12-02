import Link from "next/link";
import { ArrowUpRight, CircleHelp, Layers3, Settings2 } from "lucide-react";
import { signOut } from "@/app/actions/auth";
import type { CurrentUser } from "@/lib/auth";

export function AppShell({
  user,
  children,
}: {
  user: CurrentUser;
  children: React.ReactNode;
}) {
  const firstName = user.name.split(/\s+/)[0] || "there";

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <Link className="brand-lockup sidebar-brand" href="/">
          <span className="brand-mark"><Layers3 size={18} /></span>
          <span>Common<span className="brand-light">space</span></span>
        </Link>

        <div className="sidebar-label">WORKSPACE</div>
        <Link className="sidebar-link sidebar-link-active" href="/">
          <Layers3 size={17} /> Overview
        </Link>
        <div className="sidebar-label sidebar-label-apps">YOUR APPS</div>
        <Link className="sidebar-app-link" href="/">
          <span className="sidebar-mini-icon">✳</span>
          Browse your apps
        </Link>

        <div className="sidebar-bottom">
          {user.role === "admin" && (
            <Link className="sidebar-link" href="/admin">
              <Settings2 size={17} /> Admin console
            </Link>
          )}
          <a className="sidebar-link" href="mailto:hello@example.com">
            <CircleHelp size={17} /> Help &amp; support
            <ArrowUpRight className="sidebar-external" size={13} />
          </a>
          <div className="sidebar-profile">
            <div className="avatar">{initials(user.name)}</div>
            <div className="profile-copy">
              <strong>{firstName}</strong>
              <span>{user.role === "admin" ? "Workspace admin" : "Workspace member"}</span>
            </div>
            <form action={signOut}>
              <button className="signout-button" type="submit" aria-label="Sign out">
                ↗
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span><span className="breadcrumb-slash">/</span>
            <strong>Overview</strong>
          </div>
          <div className="topbar-right">
            <span className="topbar-date">Your team&apos;s shared space</span>
            <div className="avatar avatar-small">{initials(user.name)}</div>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
