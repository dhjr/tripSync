import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    console.log("Create Session - Auth Session:", session); // DEBUG

    if (!session || !session.user || !session.user.id) {
      console.log("Create Session - Unauthorized"); // DEBUG
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    console.log("Create Session - Body:", body); // DEBUG
    const { name } = body;

    if (!name) {
      return NextResponse.json({ error: "Session name is required" }, { status: 400 });
    }

    console.log("Create Session - Creating in DB for Admin:", session.user.id); // DEBUG

    // Create session with authenticated user as Admin
    const newSession = await prisma.session.create({
      data: {
        name,
        adminId: session.user.id,
      },
    });

    console.log("Create Session - Success:", newSession.id); // DEBUG
    return NextResponse.json({ sessionId: newSession.id });
  } catch (error) {
    console.error("Create Session - Error:", error); // DEBUG
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
