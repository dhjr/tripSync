import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { name, userName } = await req.json();

    if (!userName) {
      return NextResponse.json(
        { error: "Your name is required to start a session" },
        { status: 400 }
      );
    }

    // Transaction to ensure atomicity
    const { session, user } = await prisma.$transaction(async (tx) => {
      // 1. Create User first (we need ID for adminId, but user needs sessionId... catch-22?)
      // Actually simpler: Create Session, then Create User, then Update Session with adminId.
      
      const s = await tx.session.create({
        data: { name: name || "New Session" },
      });

      const u = await tx.user.create({
        data: {
          name: userName,
          sessionId: s.id,
        },
      });

      const updatedSession = await tx.session.update({
        where: { id: s.id },
        data: { adminId: u.id },
      });

      return { session: updatedSession, user: u };
    });

    return NextResponse.json({ session, user });
  } catch (error) {
    console.error("Create session error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
