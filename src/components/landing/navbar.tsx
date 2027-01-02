"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import { BrandLogo, GitHubIcon } from "@/components/brand-logo";
import { easeOutSmooth } from "@/components/motion-provider";

const navLinks = [
  { id: "practice", label: "Practice", href: "#practice" },
  { id: "interviews", label: "Interviews", href: "#interviews" },
  { id: "ai-feedback", label: "AI Feedback", href: "#ai-feedback" },
  { id: "progress", label: "Progress", href: "#progress" },
  { id: "resources", label: "Resources", href: "#resources" },
];

const GITHUB_URL = "https://github.com/sunnyraj1701/intervexa";

export default function LandingNavbar({ isSignedIn }: { isSignedIn: boolean }) {
  const [activeId, setActiveId] = useState<string>("practice");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = navLinks
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.1, 0.3, 0.6] }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-colors duration-200 ${
        scrolled
          ? "border-[#E5E7EB] bg-white/95 backdrop-blur-sm shadow-[0_1px_2px_rgba(16,24,32,0.04)]"
          : "border-[#E5E7EB]/80 bg-white"
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Logo + Nav */}
        <div className="flex items-center gap-8 lg:gap-10">
          <Link href="/" aria-label="Intervexa home" className="shrink-0">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            {navLinks.map((link) => {
              const isActive = activeId === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => setActiveId(link.id)}
                  className={`relative px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive ? "text-[#101820]" : "text-[#64748B] hover:text-[#101820]"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-x-3.5 -bottom-[17px] h-[2px] rounded-full bg-[#00B85C]"
                    />
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        {/* Right: Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Intervexa on GitHub"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-[#64748B] transition hover:border-[#E5E7EB] hover:bg-[#F6F8FA] hover:text-[#101820]"
          >
            <GitHubIcon className="h-[18px] w-[18px]" />
          </a>

          {isSignedIn ? (
            <Link
              href="/dashboard"
              className="group inline-flex h-10 items-center gap-2 rounded-lg bg-[#00B85C] px-4 text-sm font-semibold text-white transition hover:bg-[#008F46] active:scale-[0.98]"
            >
              Open Dashboard
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-10 items-center rounded-lg border border-[#E5E7EB] bg-white px-4 text-sm font-semibold text-[#101820] transition hover:border-[#D1D5DB] hover:bg-[#F6F8FA] active:scale-[0.98]"
              >
                Log In
              </Link>
              <Link
                href="/register"
                className="group inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#00B85C] px-4 text-sm font-semibold text-white transition hover:bg-[#008F46] active:scale-[0.98]"
              >
                Sign Up
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Intervexa on GitHub"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F6F8FA] hover:text-[#101820]"
          >
            <GitHubIcon className="h-[18px] w-[18px]" />
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#101820] transition hover:bg-[#F6F8FA]"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: easeOutSmooth }}
            className="overflow-hidden border-t border-[#E5E7EB] bg-white lg:hidden"
          >
            <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6" aria-label="Mobile navigation">
              {navLinks.map((link) => {
                const isActive = activeId === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={() => {
                      setActiveId(link.id);
                      setMobileOpen(false);
                    }}
                    className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-[#E9F8F0] text-[#008F46]"
                        : "text-[#101820] hover:bg-[#F6F8FA]"
                    }`}
                  >
                    {link.label}
                    {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#00B85C]" />}
                  </a>
                );
              })}

              <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-[#E5E7EB] pt-4">
                {isSignedIn ? (
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#00B85C] text-sm font-semibold text-white"
                  >
                    Open Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex h-11 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#101820]"
                    >
                      Log In
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex h-11 items-center justify-center rounded-lg bg-[#00B85C] text-sm font-semibold text-white"
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
