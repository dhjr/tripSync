import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    const { id: sessionId } = await params;

    let userId = session?.user?.id;
    if (!userId) {
        userId = req.headers.get("x-user-id") || undefined; 
    }

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if session exists
    const existingSession = await prisma.session.findUnique({
      where: { id: sessionId },
    });

    if (!existingSession) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    // Upsert Participant
    const participant = await prisma.participant.upsert({
      where: {
        userId_sessionId: {
            userId: userId,
            sessionId: sessionId,
        }
      },
      update: {
          updatedAt: new Date(),
      },
      create: {
        userId: userId,
        sessionId: sessionId,
      },
      include: {
          user: true // Return user info
      }
    });

    return NextResponse.json({ 
        participantId: participant.id,
        user: participant.user 
    });

  } catch (error) {
    console.error("Join session error:", error);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}
