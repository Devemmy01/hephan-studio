"use client";

import clsx from "clsx";
import { HephanSymbol } from "@/components/Logo";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type AdminUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
} | null | undefined;

const groups = [
  {
    label: null,
    links: [
      { href: "/admin", label: "Overview", icon: "grid" },
      { href: "/admin/activity", label: "Activity", icon: "pulse" },
    ],
  },
  {
    label: "Studio",
    links: [
      { href: "/admin/projects", label: "Projects", icon: "briefcase" },
      { href: "/admin/inquiries", label: "Inquiries", icon: "message" },
    ],
  },
  {
    label: "Products",
    links: [
      { href: "/admin/products", label: "All products", icon: "layers" },
      { href: "/admin/academy", label: "Academy", icon: "spark" },
      { href: "/admin/marketplace", label: "Marketplace", icon: "store" },
      { href: "/admin/creators", label: "Creators", icon: "badge" },
    ],
  },
  {
    label: "Content",
    links: [
      { href: "/admin/posts", label: "Journal posts", icon: "file" },
      { href: "/admin/subscribers", label: "Subscribers", icon: "users" },
      { href: "/admin/inbox", label: "Email inbox", icon: "mail" },
    ],
  },
  {
    label: "Operations",
    links: [
      { href: "/admin/stack", label: "Stack & services", icon: "cpu" },
      { href: "/admin/system", label: "System health", icon: "shield" },
    ],
  },
] as const;

type NavLink = (typeof groups)[number]["links"][number];

function isActiveRoute(pathname: string, href: string) {
  return pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
}

// NextAuth builds its sign-out redirect from NEXTAUTH_URL, which points at the
// live site, so signing out of a local or preview copy used to land on
// production. Sign out without its redirect and stay on this origin instead.
async function signOutHere() {
  await signOut({ redirect: false });
  window.location.assign("/admin/login");
}

function NavItem({ item, active, badge }: { item: NavLink; active: boolean; badge?: number }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={clsx(
        "group flex items-center gap-3 rounded-xl px-3 py-[0.4rem] text-sm font-medium transition",
        active
          ? "bg-white/[0.07] text-white shadow-[inset_0_0_0_1px_rgba(242,237,229,0.08)]"
          : "text-white/65 hover:bg-white/[0.04] hover:text-white/90",
      )}
    >
      <AdminIcon name={item.icon} active={active} />
      <span>{item.label}</span>
      {badge ? (
        <span className="ml-auto min-w-[1.25rem] rounded-full bg-ember px-1.5 py-0.5 text-center text-[10px] font-bold tabular-nums text-forge">
          {badge > 99 ? "99+" : badge}
        </span>
      ) : (
        active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-ember" />
      )}
    </Link>
  );
}

export default function AdminNav({ user, badges = {} }: { user: AdminUser; badges?: Record<string, number> }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => setIsOpen(false), [pathname]);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-white/[0.07] bg-coal lg:flex">
        <div className="flex h-20 shrink-0 items-center border-b border-white/[0.07] px-7">
          <Link href="/admin" className="flex items-center gap-3" aria-label="Hephan admin home">
            <HephanSymbol size={32} className="text-white" title="" />
            <span>
              <span className="block text-sm font-bold tracking-[0.18em] text-white">HEPHAN</span>
              <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">Operations</span>
            </span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5">
          <nav className="space-y-5" aria-label="Admin navigation">
            {groups.map((group) => (
              <div key={group.label ?? "main"}>
                {group.label && (
                  <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">{group.label}</p>
                )}
                <div className="space-y-0.5">
                  {group.links.map((item) => (
                    <NavItem key={item.href} item={item} active={isActiveRoute(pathname, item.href)} badge={badges[item.href]} />
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 border-t border-white/[0.07] px-4 py-3">
          <div className="min-w-0 flex-1 px-1">
            <p className="truncate text-sm font-semibold text-white">{user?.name || "Admin"}</p>
            <p className="truncate text-[11px] text-white/45">{user?.email || "Hephan operations"}</p>
          </div>
          <Link
            href="/"
            target="_blank"
            title="View the live site"
            aria-label="View site (opens in a new tab)"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] text-white/60 transition hover:border-white/20 hover:text-white"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
            </svg>
          </Link>
          <button
            type="button"
            onClick={() => signOutHere()}
            title="Sign out"
            aria-label="Sign out"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-500/15 bg-red-500/[0.04] text-red-300 transition hover:bg-red-500/10"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4" />
            </svg>
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-coal/90 px-4 backdrop-blur-xl lg:hidden">
        <div className="flex h-16 items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2.5">
            <HephanSymbol size={32} className="text-white" title="" />
            <span className="text-xs font-bold tracking-[0.18em]">HEPHAN / ADMIN</span>
          </Link>
          <button
            type="button"
            onClick={() => setIsOpen((current) => !current)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03]"
            aria-expanded={isOpen}
            aria-label={isOpen ? "Close admin menu" : "Open admin menu"}
          >
            <span className="text-lg">{isOpen ? "×" : "☰"}</span>
          </button>
        </div>

        {isOpen && (
          <div className="border-t border-white/[0.07] py-3">
            <nav className="max-h-[70svh] space-y-4 overflow-y-auto" aria-label="Mobile admin navigation">
              {groups.map((group) => (
                <div key={group.label ?? "main"}>
                  {group.label && <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">{group.label}</p>}
                  <div className="space-y-0.5">
                    {group.links.map((item) => (
                      <NavItem key={item.href} item={item} active={isActiveRoute(pathname, item.href)} badge={badges[item.href]} />
                    ))}
                  </div>
                </div>
              ))}
            </nav>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/[0.07] pt-3">
              <Link href="/" target="_blank" className="flex h-10 items-center justify-center rounded-xl border border-white/10 text-xs text-white/75">View site ↗</Link>
              <button type="button" onClick={() => signOutHere()} className="h-10 rounded-xl border border-red-500/20 text-xs text-red-300">Sign out</button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

function AdminIcon({ name, active }: { name: NavLink["icon"]; active: boolean }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    message: <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />,
    spark: <path d="m12 3-1.6 4.4L6 9l4.4 1.6L12 15l1.6-4.4L18 9l-4.4-1.6L12 3ZM5 15l-.8 2.2L2 18l2.2.8L5 21l.8-2.2L8 18l-2.2-.8L5 15Z" />,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    store: <><path d="M4 9.5 5 4h14l1 5.5" /><path d="M4.5 9.5v9.3c0 .7.6 1.2 1.2 1.2h12.6c.7 0 1.2-.5 1.2-1.2V9.5" /><path d="M9 20v-5.5h6V20" /></>,
    pulse: <path d="M3 12h4l2.5-6 5 12 2.5-6H21" />,
    badge: <><circle cx="12" cy="8" r="4" /><path d="M5 21v-1a7 7 0 0 1 14 0v1" /><path d="m15.5 4.5 1.5 1.5 3-3" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /></>,
    shield: <><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></>,
    cpu: <><rect x="6" y="6" width="12" height="12" rx="2" /><rect x="9.5" y="9.5" width="5" height="5" rx="0.5" /><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" /></>,
  };

  return (
    <span className={clsx("flex h-7 w-7 shrink-0 items-center justify-center rounded-lg", active ? "bg-ember/15 text-ember" : "bg-white/[0.035] text-white/55 group-hover:text-white/80")}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {paths[name]}
      </svg>
    </span>
  );
}
