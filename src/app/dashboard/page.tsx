import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "./logout-button";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link className="auth-brand" href="/">
          <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
          <span>intervexa</span>
        </Link>
        <LogoutButton />
      </header>
      <section className="dashboard-content">
        <p className="auth-kicker">YOUR PRACTICE SPACE</p>
        <h1>Welcome, {user.name.split(" ")[0]}.</h1>
        <p>You’re signed in as {user.email}. Your interview practice journey starts here.</p>
        <div className="dashboard-next">
          <span className="dashboard-icon" aria-hidden="true">✦</span>
          <div><strong>Your practice room is coming up next</strong><p>Account sign-in is ready. Interview sessions will be added here.</p></div>
        </div>
        <Link className="dashboard-home-link" href="/">Explore Intervexa <span aria-hidden="true">→</span></Link>
      </section>
    </main>
  );
}
