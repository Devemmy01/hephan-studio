"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import clsx from "clsx";
import AcademyAuthForm from "@/components/academy/AcademyAuthForm";
import AcademyThemeToggle from "@/components/academy/AcademyThemeToggle";
import { LoadingSpinner } from "@/components/academy/dashboard/LoadingStates";
import { HephanLogo } from "@/components/Logo";
import { getFirebaseAuth } from "@/lib/firebase/client";

const navItems = [
  { href: "/academy/studio", label: "Courses" },
  { href: "/academy/studio/earnings", label: "Earnings" },
];

/** Creator Studio frame: its own header and nav, sharing the learner's account. */
export default function StudioShell({ children }: { children: ReactNode }) {
  const auth = useMemo(() => getFirebaseAuth(), []);
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  // Courses and Earnings only mean something once the creator is approved.
  const [approved, setApproved] = useState(false);

  useEffect(
    () =>
      onAuthStateChanged(auth, (current) => {
        setUser(current);
        setReady(true);
      }),
    [auth],
  );

  useEffect(() => {
    if (!user) {
      setApproved(false);
      return;
    }
    let active = true;
    void (async () => {
      try {
        const token = await user.getIdToken();
        const response = await fetch("/api/marketplace/creator/profile", { headers: { Authorization: `Bearer ${token}` } });
        const payload = await response.json();
        if (active) setApproved(response.ok && payload.creatorProfile?.status === "approved");
      } catch {
        if (active) setApproved(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user]);

  async function handleSignOut() {
    await fetch("/api/academy/session", { method: "DELETE" }).catch(() => undefined);
    await signOut(auth);
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-bg text-fg">
      <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 md:px-8">
          <div className="flex items-center gap-3">
            <Link href="/academy/studio" aria-label="Creator Studio home" className="rounded-chip text-fg">
              <HephanLogo height={30} title="" />
            </Link>
            <span className="eyebrow border-l border-border pl-3">Creator Studio</span>
          </div>
          <div className="flex items-center gap-2">
            {approved && (
              <nav aria-label="Studio" className="hidden items-center gap-1 sm:flex">
                {navItems.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={clsx(
                        "rounded-full px-4 py-2 text-body-sm font-medium transition-colors duration-200",
                        active ? "bg-surface-2 text-fg" : "text-muted hover:text-fg",
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            )}
            <AcademyThemeToggle />
          </div>
        </div>
        {approved && (
          <nav aria-label="Studio" className="flex gap-1 border-t border-border px-4 py-2 sm:hidden">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className={clsx(
                  "flex-1 rounded-full px-4 py-2 text-center text-body-sm font-medium",
                  pathname === item.href ? "bg-surface-2 text-fg" : "text-muted",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 md:px-8 md:py-12">
        {!ready ? (
          <div className="flex items-center gap-3 py-24 text-body-sm text-muted">
            <LoadingSpinner /> Opening your studio…
          </div>
        ) : !user ? (
          <StudioSignIn redirectTo={pathname || "/academy/studio"} />
        ) : (
          children
        )}
      </main>

      {user && (
        <footer className="mx-auto w-full max-w-[1200px] px-4 text-body-sm text-muted md:px-8">
          {/* The rule sits inside the padding so it lines up with the content above. */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-6">
            <span className="min-w-0 truncate">
              Signed in as <span className="text-fg">{user.email}</span>
            </span>
            <span className="flex gap-4">
              <Link href="/academy/dashboard" className="hover:text-fg">
                Back to learning
              </Link>
              <button type="button" onClick={handleSignOut} className="hover:text-fg">
                Sign out
              </button>
            </span>
          </div>
        </footer>
      )}
    </div>
  );
}

function StudioSignIn({ redirectTo }: { redirectTo: string }) {
  return (
    <div className="grid items-center gap-10 py-6 lg:grid-cols-[1fr_460px] lg:py-12">
      <div className="max-w-xl">
        <p className="eyebrow">Teach on Hephan</p>
        <h1 className="mt-4 font-display text-h2-sm font-semibold tracking-display md:text-h2">
          Share what you know. Get paid for every sale.
        </h1>
        <p className="mt-5 text-body text-muted md:text-body-lg">
          Sign in with your Hephan account to open Creator Studio. New here? Create an account, then apply
          to teach. We review every creator and every course before it goes on the marketplace.
        </p>
      </div>
      <Suspense fallback={null}>
        <AcademyAuthForm redirectTo={redirectTo} context="studio" />
      </Suspense>
    </div>
  );
}
