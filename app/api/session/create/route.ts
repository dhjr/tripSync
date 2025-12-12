import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name } = await req.json();

    if (!name) {
      return NextResponse.json({ error: "Session name is required" }, { status: 400 });
    }

    // Create session with authenticated user as Admin
    const newSession = await prisma.session.create({
      data: {
        name,
        adminId: session.user.id,
      },
    });

    return NextResponse.json({ sessionId: newSession.id });
  } catch (error) {
    console.error("Create session error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
