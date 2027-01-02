import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F6F8FA] px-5 text-center">
      <BrandLogo />
      <p className="mt-8 font-mono text-xs font-bold uppercase tracking-widest text-[#008F46]">
        404 · Not found
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#101820]">
        Page not found
      </h1>
      <p className="mt-2 max-w-sm text-sm text-[#64748B]">
        The interview session or page you’re looking for doesn’t exist or may have been deleted.
      </p>
      <div className="mt-7 flex gap-3">
        <Link
          href="/dashboard"
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#00B85C] px-5 text-sm font-semibold text-white transition hover:bg-[#008F46]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-lg border border-[#E5E7EB] bg-white px-5 text-sm font-semibold text-[#101820] transition hover:bg-[#F6F8FA]"
        >
          Home
        </Link>
      </div>
    </main>
  );
}
