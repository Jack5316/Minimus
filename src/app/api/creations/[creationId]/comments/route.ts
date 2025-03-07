import { NextRequest } from 'next/server';
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export const POST = async (
  request: NextRequest,
  { params }: { params: { creationId: string } }
) => {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // No need to await params.creationId, just use it directly
    const decoded = jwt.verify(sessionToken, process.env.JWT_SECRET || "dev_secret") as {
      userID: string;
      username: string;
    };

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
      where: { creationID: parseInt(params.creationId) }
    });

    if (!creation) {
      return NextResponse.json({ error: "Creation not found" }, { status: 404 });
    }

    console.log("Creating comment with userID:", decoded.userID);

    const comment = await prisma.modelCreationComments.create({
      data: {
        creationCommentContent: content,
        creationID: parseInt(params.creationId),
        userID: parseInt(decoded.userID),
        createdAt: new Date()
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
};

export const runtime = 'edge';
