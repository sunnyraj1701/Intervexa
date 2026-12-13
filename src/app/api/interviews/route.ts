import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const runtime = "nodejs";

const starterQuestions = [
  "Tell me about yourself and the experience you would bring to this role.",
  "Describe a challenging problem you solved and how you approached it.",
  "Tell me about a time you worked through a disagreement with a teammate.",
  "What is a project or accomplishment you are especially proud of?",
  "What skills would you like to develop in your next role?",
];

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please sign in to start a practice session." }, { status: 401 });

  let body: { role?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Please choose a role to practice for." }, { status: 400 });
  }

  const role = typeof body.role === "string" ? body.role.trim() : "";
  if (role.length < 2 || role.length > 100) {
    return Response.json({ error: "Role must be between 2 and 100 characters." }, { status: 400 });
  }

  try {
    const interview = await prisma.interviews.create({
      data: {
        role,
        users: { connect: { id: user.id } },
        questions: { create: starterQuestions.map((question) => ({ question })) },
      },
      select: { id: true },
    });
    return Response.json({ interview }, { status: 201 });
  } catch (error) {
    console.error("Interview creation failed", error);
    return Response.json({ error: "We couldn’t start your practice session right now." }, { status: 500 });
  }
}
