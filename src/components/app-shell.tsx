"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  History,
  LayoutGrid,
  LogOut,
  Menu,
  Plus,
  X,
} from "lucide-react";
import { BrandLogo, GitHubIcon } from "@/components/brand-logo";
import { easeOutSmooth } from "@/components/motion-provider";
import { getUserInitials } from "@/lib/types";

type AppUser = {
  id: string;
  name: string;
  email: string;
};

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid },
  { href: "/interviews/new", label: "New Interview", icon: Plus },
  { href: "/history", label: "History", icon: History },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
];

const GITHUB_URL = "https://github.com/sunnyraj1701/intervexa";

export default function AppShell({
  user,
  children,
}: {
  user: AppUser;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F8FA] text-[#101820]">
      <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6 lg:gap-8">
            <Link href="/dashboard" aria-label="Intervexa dashboard" className="shrink-0">
              <BrandLogo />
            </Link>

            <nav className="hidden items-center gap-1 md:flex" aria-label="Workspace navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                      active
                        ? "text-[#101820]"
                        : "text-[#64748B] hover:bg-[#F6F8FA] hover:text-[#101820]"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? "text-[#00B85C]" : "text-[#64748B]"}`} />
                    {item.label}
                    {active && (
                      <motion.span
                        layoutId="workspace-active-underline"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-x-2 -bottom-[13px] h-[2px] rounded-full bg-[#00B85C]"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Intervexa on GitHub"
              className="hidden h-9 w-9 items-center justify-center rounded-lg text-[#64748B] transition hover:bg-[#F6F8FA] hover:text-[#101820] sm:inline-flex"
            >
              <GitHubIcon className="h-[18px] w-[18px]" />
            </a>

            <div className="hidden items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F6F8FA] py-1 pl-1 pr-3 sm:flex">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#101820] text-xs font-bold text-[#00B85C]">
                {getUserInitials(user.name)}
              </span>
              <span className="max-w-[140px] truncate text-xs font-semibold text-[#101820]">
                {user.name}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="hidden items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold text-[#101820] transition hover:border-[#D1D5DB] hover:bg-[#F6F8FA] disabled:opacity-60 sm:inline-flex"
            >
              <LogOut className="h-3.5 w-3.5 text-[#64748B]" />
              {loggingOut ? "Signing out…" : "Log out"}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#101820] md:hidden"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: easeOutSmooth }}
              className="overflow-hidden border-t border-[#E5E7EB] bg-white md:hidden"
            >
              <div className="px-4 py-3">
                <nav className="grid gap-1" aria-label="Mobile navigation">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium ${
                          active
                            ? "bg-[#E9F8F0] text-[#008F46]"
                            : "text-[#101820] hover:bg-[#F6F8FA]"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>
                <div className="mt-3 flex items-center justify-between border-t border-[#E5E7EB] pt-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#101820]">{user.name}</p>
                    <p className="truncate text-xs text-[#64748B]">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold text-[#101820]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Log out
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
