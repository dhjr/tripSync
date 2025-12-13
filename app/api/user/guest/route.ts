import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const name = body.name || "Guest";

    const user = await prisma.user.create({
      data: {
        name: name,
        email: null, // Guests have no email
      },
    });

    return NextResponse.json({
      id: user.id,
      name: user.name,
    });
  } catch (error) {
    console.error("Error creating guest user:", error);
    return NextResponse.json(
      { error: "Failed to create guest user" },
      { status: 500 }
    );
  }
}
