import { createSession, verifyPassword } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: { email?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Please submit valid login details." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) {
    return Response.json({ error: "Enter your email and password." }, { status: 400 });
  }
  if (new TextEncoder().encode(password).length > 72) {
    return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  try {
    const user = await prisma.users.findUnique({ where: { email } });
    if (!user || !(await verifyPassword(password, user.password))) {
      return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
    }

    await createSession(user.id);
    return Response.json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    console.error("Login failed", error);
    return Response.json({ error: "We couldn’t sign you in right now." }, { status: 500 });
  }
}
