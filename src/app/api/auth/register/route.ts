import { Prisma } from "@/generated/prisma/client";
import { createSession, hashPassword } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: { name?: unknown; email?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Please submit valid form details." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (name.length < 2 || name.length > 100) {
    return Response.json({ error: "Name must be between 2 and 100 characters." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (password.length < 8 || new TextEncoder().encode(password).length > 72) {
    return Response.json({ error: "Password must be at least 8 characters and no more than 72 bytes." }, { status: 400 });
  }

  try {
    const user = await prisma.users.create({
      data: { name, email, password: await hashPassword(password) },
      select: { id: true, name: true, email: true },
    });
    await createSession(user.id);
    return Response.json({ user }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return Response.json({ error: "An account with that email already exists." }, { status: 409 });
    }
    console.error("Registration failed", error);
    return Response.json({ error: "We couldn’t create your account right now." }, { status: 500 });
  }
}
