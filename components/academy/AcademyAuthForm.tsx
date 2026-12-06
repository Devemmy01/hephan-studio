"use client";

import { type FormEvent, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { getFirebaseAuth, googleProvider } from "@/lib/firebase/client";
import { holdDashboardUntil } from "@/lib/academy-signin-gate";

type AuthMode = "signin" | "signup";

function getAuthErrorMessage(error: unknown) {
  if (!(error instanceof FirebaseError)) {
    return error instanceof Error ? error.message : "Authentication failed. Please try again.";
  }
  const messages: Record<string, string> = {
    "auth/configuration-not-found": "Student sign-in is not configured yet. Please contact Hephan support.",
    "auth/operation-not-allowed": "This sign-in method is not enabled yet. Please contact Hephan support.",
    "auth/invalid-credential": "The email or password you entered is incorrect.",
    "auth/email-already-in-use": "An account already exists for this email.",
    "auth/weak-password": "Choose a stronger password with at least 6 characters.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled.",
    "auth/popup-blocked": "Allow pop-ups in your browser to continue with Google.",
    "auth/too-many-requests": "Too many attempts. Please wait and try again.",
  };
  return messages[error.code] ?? "Authentication failed. Please try again.";
}

export default function AcademyAuthForm({
  redirectTo = "/academy/dashboard",
  context = "academy",
}: { redirectTo?: string; context?: "academy" | "studio" } = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const referralCode = searchParams.get("ref") ?? "";
  const [mode, setMode] = useState<AuthMode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [ageNudge, setAgeNudge] = useState(false);
  const ageBoxRef = useRef<HTMLInputElement>(null);
  const auth = useMemo(() => getFirebaseAuth(), []);

  /** New accounts need the age line ticked, whichever way they sign up. */
  function blockedByAge() {
    if (mode !== "signup" || ageConfirmed) return false;
    setAgeNudge(true);
    setStatus("error");
    setMessage("Please confirm you’re 18 or older, or that a parent or guardian has agreed.");
    ageBoxRef.current?.focus();
    return true;
  }

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setStatus("idle");
    setMessage("");
    setAgeNudge(false);
  }

  async function createSession(idToken: string) {
    const response = await fetch("/api/academy/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken, referralCode, ageConfirmed: mode === "signup" && ageConfirmed }),
    });
    const payload = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;
    if (!response.ok) {
      throw new Error(
        payload?.error ?? "Could not create your Academy session. Please try again.",
      );
    }
  }

  async function handleGoogleSignIn() {
    if (blockedByAge()) return;
    try {
      setStatus("loading");
      setMessage("");
      await holdDashboardUntil(async () => {
        const credential = await signInWithPopup(auth, googleProvider);
        await createSession(await credential.user.getIdToken());
      });
      router.push(redirectTo);
    } catch (error) {
      setStatus("error");
      setMessage(getAuthErrorMessage(error));
    }
  }

  async function handleEmailAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (blockedByAge()) return;
    try {
      setStatus("loading");
      setMessage("");
      await holdDashboardUntil(async () => {
        const credential = mode === "signup"
          ? await createUserWithEmailAndPassword(auth, email, password)
          : await signInWithEmailAndPassword(auth, email, password);
        const named = mode === "signup" && Boolean(name.trim());
        if (named) await updateProfile(credential.user, { displayName: name.trim() });
        // The token issued at sign-up predates the name, so ask for a fresh one
        // or the learner is saved under their email prefix.
        await createSession(await credential.user.getIdToken(named));
      });
      router.push(redirectTo);
    } catch (error) {
      setStatus("error");
      setMessage(getAuthErrorMessage(error));
    }
  }

  return (
    <div className="relative rounded-[1.45rem] bg-gradient-to-br from-black/[0.1] via-white/70 to-black/[0.06] p-px shadow-[0_22px_70px_rgba(16,15,14,0.18)] dark:from-white/15 dark:via-white/[0.04] dark:to-white/10 dark:shadow-[0_38px_130px_rgba(0,0,0,0.52)] sm:rounded-[2.15rem]">
      <div className="academy-auth-card relative overflow-hidden rounded-[calc(1.45rem-1px)] bg-white/92 p-4 text-forge backdrop-blur-2xl dark:bg-coal/96 dark:text-white sm:rounded-[calc(2.15rem-1px)] sm:p-8">
        <div className="relative mb-5 flex items-start justify-between gap-5 sm:mb-7">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent-text">{mode === "signin" ? "Welcome back" : "Start learning"}</p>
            <h2 className="mt-2 text-[1.55rem] font-semibold tracking-[-0.025em] text-forge dark:text-white sm:text-[1.75rem]">{mode === "signin" ? "Open your workspace" : "Create your account"}</h2>
            {referralCode && (
              <p className="mt-2 inline-flex rounded-full border border-ember/20 bg-ember/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-accent-text">
                Referral applied
              </p>
            )}
          </div>
        </div>

        <div className="academy-auth-segment mb-5 grid grid-cols-2 rounded-2xl border border-black/[0.08] bg-black/[0.035] p-1.5 dark:border-white/[0.08] dark:bg-black/35 sm:mb-6">
          {(["signin", "signup"] as AuthMode[]).map((item) => (
            <button key={item} type="button" onClick={() => changeMode(item)} className={`rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-300 ${mode === item ? "academy-auth-tab-active bg-forge text-white shadow-[0_8px_24px_rgba(16,15,14,0.18)] dark:bg-white dark:text-forge dark:shadow-[0_8px_24px_rgba(0,0,0,0.25)]" : "text-steel-deep hover:bg-white/70 hover:text-forge dark:text-white/42 dark:hover:bg-white/[0.04] dark:hover:text-white/80"}`}>
              {item === "signin" ? "Sign in" : "Sign up"}
            </button>
          ))}
        </div>

        {mode === "signup" && (
          <label
            className={`mb-4 flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3 text-[13px] leading-5 transition sm:mb-5 ${
              ageNudge && !ageConfirmed
                ? "border-red-500/40 bg-red-500/[0.06] text-forge dark:text-white"
                : "border-black/[0.08] bg-black/[0.02] text-steel-deep dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-white/65"
            }`}
          >
            <input
              ref={ageBoxRef}
              type="checkbox"
              checked={ageConfirmed}
              onChange={(event) => {
                setAgeConfirmed(event.target.checked);
                if (event.target.checked && ageNudge) {
                  setAgeNudge(false);
                  setStatus("idle");
                  setMessage("");
                }
              }}
              className="mt-0.5 h-4 w-4 shrink-0 accent-ember"
            />
            <span>
              I’m 18 or older, or a parent or guardian has agreed to this account.{" "}
              <a href="/privacy#children-and-young-learners" className="font-semibold text-accent-text underline underline-offset-2 hover:text-forge dark:text-white/70 dark:hover:text-white">
                Why we ask
              </a>
            </span>
          </label>
        )}

        <button type="button" onClick={handleGoogleSignIn} disabled={status === "loading"} className="group flex w-full items-center justify-center gap-3 rounded-2xl border border-black/[0.08] bg-white px-5 py-3.5 text-sm font-semibold text-forge shadow-[0_10px_30px_rgba(16,15,14,0.08)] transition hover:-translate-y-0.5 hover:border-ember/25 hover:bg-ash disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:shadow-[0_10px_30px_rgba(0,0,0,0.18)]">
          <GoogleIcon />
          Continue with Google
        </button>

        <div className="my-5 flex items-center gap-4 sm:my-6"><span className="h-px flex-1 bg-black/[0.08] dark:bg-white/[0.08]" /><span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6e685f] dark:text-white/25">or use email</span><span className="h-px flex-1 bg-black/[0.08] dark:bg-white/[0.08]" /></div>

        <form onSubmit={handleEmailAuth} className="space-y-3.5">
          {mode === "signup" && (
            <label className="block">
              <span className="mb-2 block text-[11px] font-semibold tracking-wide text-steel-deep dark:text-white/45">Full name</span>
              <span className="relative block"><FieldIcon type="user" /><input value={name} onChange={(event) => setName(event.target.value)} className="academy-auth-input" placeholder="How should we address you?" autoComplete="name" required /></span>
            </label>
          )}
          <label className="block">
            <span className="mb-2 block text-[11px] font-semibold tracking-wide text-steel-deep dark:text-white/45">Email address</span>
            <span className="relative block"><FieldIcon type="email" /><input value={email} onChange={(event) => setEmail(event.target.value)} className="academy-auth-input" placeholder="you@example.com" type="email" autoComplete="email" required /></span>
          </label>
          <label className="block">
            <span className="mb-2 block text-[11px] font-semibold tracking-wide text-steel-deep dark:text-white/45">Password</span>
            <span className="relative block">
              <FieldIcon type="lock" />
              <input value={password} onChange={(event) => setPassword(event.target.value)} className="academy-auth-input pr-14" placeholder="At least 6 characters" type={showPassword ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={6} required />
              <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[#6e685f] transition hover:text-accent-text dark:text-white/35 dark:hover:text-white" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button>
            </span>
          </label>

          {message && <p className="rounded-2xl border border-red-500/20 bg-red-500/[0.08] px-4 py-3 text-sm leading-5 text-red-700 dark:text-red-200">{message}</p>}

          <button type="submit" disabled={status === "loading"} className="academy-auth-submit group relative mt-2 flex w-full items-center justify-center overflow-hidden rounded-2xl bg-ember px-6 py-4 text-sm font-bold text-forge shadow-[0_16px_36px_rgba(255,75,31,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_44px_rgba(255,75,31,0.38)] disabled:cursor-not-allowed disabled:opacity-60">
            <span className="relative z-10">{status === "loading" ? "Preparing your workspace…" : mode === "signup" ? (context === "studio" ? "Create account" : "Create student account") : context === "studio" ? "Open Creator Studio" : "Open my dashboard"}</span>
            {status !== "loading" && <svg width="17" height="17" viewBox="0 0 24 24" fill="none" className="relative z-10 ml-2 transition-transform group-hover:translate-x-1" aria-hidden="true"><path d="m9 18 6-6-6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>}
          </button>
        </form>
        <p className="relative mt-5 text-center text-[10px] leading-5 text-[#6e685f] dark:text-white/30">By continuing, you confirm you’re 18 or older or have a parent’s or guardian’s permission, agree to Hephan’s <a href="/terms" className="font-semibold text-accent-text underline underline-offset-2 hover:text-forge dark:text-white/55 dark:hover:text-white">Terms</a> and acknowledge the <a href="/privacy" className="font-semibold text-accent-text underline underline-offset-2 hover:text-forge dark:text-white/55 dark:hover:text-white">Privacy Policy</a>. Subscription and certificate payments are also covered by our <a href="/refund-policy" className="font-semibold text-accent-text underline underline-offset-2 hover:text-forge dark:text-white/55 dark:hover:text-white">Refund Policy</a>.</p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.5-.2-2.2H12v4.3h5.4a4.6 4.6 0 0 1-2 3v2.8h3.3c1.9-1.8 2.9-4.4 2.9-7.9Z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.8c-.9.6-2.1 1-3.4 1a5.9 5.9 0 0 1-5.5-4.1H3.1v2.9A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.5 13.7a6 6 0 0 1 0-3.4V7.4H3.1a10 10 0 0 0 0 9.2l3.4-2.9Z"/><path fill="#EA4335" d="M12 6.2c1.5 0 2.8.5 3.9 1.5l2.9-2.9A9.8 9.8 0 0 0 3.1 7.4l3.4 2.9A5.9 5.9 0 0 1 12 6.2Z"/></svg>;
}

function FieldIcon({ type }: { type: "user" | "email" | "lock" }) {
  return (
    <span className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-[#6e685f] dark:text-white/25">
      {type === "user" && <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6"/><path d="M5.5 20c.6-3.3 2.8-5 6.5-5s5.9 1.7 6.5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>}
      {type === "email" && <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" stroke="currentColor" strokeWidth="1.6"/><path d="m5 7 7 5 7-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>}
      {type === "lock" && <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4.5" y="10" width="15" height="10" rx="2.5" stroke="currentColor" strokeWidth="1.6"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10" stroke="currentColor" strokeWidth="1.6"/><circle cx="12" cy="15" r="1" fill="currentColor"/></svg>}
    </span>
  );
}
