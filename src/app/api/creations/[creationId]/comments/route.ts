import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
<<<<<<< HEAD
=======
// import jwt from "jsonwebtoken"; // Not used in this file
>>>>>>> da4eceb4fa84b4c67a1c5ee9582d3886e38ec143
import { verifyJwtWithFallback } from "@/lib/jwt-utils";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ creationId: string }> }
) {
  try {
    const { creationId } = await params;
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let decoded: { userID: string; username: string };
    try {
      decoded = verifyJwtWithFallback<{ userID: string; username: string }>(sessionToken);
    } catch (error) {
      console.error("Authentication failed:", error);
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    const { content } = await request.json();
    if (!content?.trim()) {
      return NextResponse.json({ error: "Comment content is required" }, { status: 400 });
    }

    const user = await prisma.minimisUser.findUnique({
      where: { userID: parseInt(decoded.userID) }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const creation = await prisma.modelCreation.findUnique({
      where: { creationID: parseInt(creationId) }
    });

    if (!creation) {
      return NextResponse.json({ error: "Creation not found" }, { status: 404 });
    }

    console.log("Creating comment with userID:", decoded.userID);

    const comment = await prisma.modelCreationComments.create({
      data: {
        creationCommentContent: content,
        creationID: parseInt(creationId),
        userID: parseInt(decoded.userID),
      },
      include: {
        user: true,
      },
    });

    return NextResponse.json(comment);
  } catch (error) {
    console.error("Failed to create comment:", error);
    if (error instanceof Error) {
      console.error("Error details:", error.message);
    }
    return NextResponse.json(
      { error: "Failed to create comment" },
      { status: 500 }
    );
  }
}