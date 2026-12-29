import Link from "next/link";
import { ArrowLeftIcon, BrandLogo } from "@/components/icons";

export default function NotFound() {
  return (
    <main className="auth-backdrop flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <BrandLogo />
      <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-blue-600">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-slate-950">
        Page not found
      </h1>
      <p className="mt-2 max-w-sm text-sm text-slate-600">
        The interview session or page you’re looking for doesn’t exist or may have been deleted.
      </p>
      <div className="mt-7 flex gap-3">
        <Link
          href="/dashboard"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to dashboard
        </Link>
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Home
        </Link>
      </div>
    </main>
  );
}
