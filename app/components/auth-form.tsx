"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, ArrowRight, Layers3, LockKeyhole } from "lucide-react";
import { signIn, signUp } from "@/app/actions/auth";

export function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const isSignUp = mode === "signup";
  const action = isSignUp ? signUp : signIn;
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <main className="auth-page">
      <header className="auth-nav">
        <Link className="brand-lockup" href="/">
          <span className="brand-mark"><Layers3 size={18} /></span>
          <span>Common<span className="brand-light">space</span></span>
        </Link>
        <Link className="back-link" href="/"><ArrowLeft size={14} /> Back home</Link>
      </header>
      <div className="auth-content">
        <div className="auth-card">
          <div className="auth-card-brand">
            <span className="brand-mark brand-mark-large"><Layers3 size={23} /></span>
          </div>
          <span className="eyebrow">{isSignUp ? "A PLACE FOR YOUR TEAM" : "WELCOME BACK"}</span>
          <h1>{isSignUp ? "Make yourself at home." : "Good to have you back."}</h1>
          <p className="auth-intro">
            {isSignUp
              ? "Create your account and your workspace admin will set you up with the right apps."
              : "Sign in to pick up right where your team left off."}
          </p>

          {state.error && <p className="form-message form-error" role="alert">{state.error}</p>}
          {state.message && (
            <p className="form-message form-success" role="status">
              {state.message}{" "}
              <Link href="/signin">Sign in</Link>
            </p>
          )}

          {!state.message && (
            <form action={formAction} className="auth-form">
              {isSignUp && (
                <label className="field-label">
                  Your name
                  <input
                    autoComplete="name"
                    maxLength={80}
                    minLength={2}
                    name="name"
                    placeholder="Alex Morgan"
                    required
                  />
                </label>
              )}
              <label className="field-label">
                Work email
                <input
                  autoComplete="email"
                  maxLength={254}
                  name="email"
                  placeholder="you@company.com"
                  required
                  type="email"
                />
              </label>
              <label className="field-label">
                Password
                <input
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  maxLength={72}
                  minLength={isSignUp ? 12 : undefined}
                  name="password"
                  placeholder={isSignUp ? "At least 12 characters" : "Your password"}
                  required
                  type="password"
                />
              </label>
              <button className="button button-dark auth-submit" disabled={pending} type="submit">
                {pending
                  ? "One moment…"
                  : isSignUp
                    ? "Create your account"
                    : "Sign in to your workspace"}
                {!pending && <ArrowRight size={16} />}
              </button>
            </form>
          )}

          <div className="auth-switch">
            {isSignUp ? (
              <>Already part of the team? <Link href="/signin">Sign in</Link></>
            ) : (
              <>New to the workspace? <Link href="/signup">Create an account</Link></>
            )}
          </div>
        </div>
        <div className="auth-security"><LockKeyhole size={13} /> Your workspace, securely yours</div>
      </div>
      <span className="auth-decoration auth-decoration-one" aria-hidden="true" />
      <span className="auth-decoration auth-decoration-two" aria-hidden="true" />
    </main>
  );
}
