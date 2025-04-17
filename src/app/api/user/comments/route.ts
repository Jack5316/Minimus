import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

interface JwtPayload {
  userID: string;
}

export async function GET() {
  try {
    // Get user from session token
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify the JWT token
    let tokenData;
    try {
      tokenData = jwt.verify(sessionToken, process.env.JWT_SECRET || "dev_secret") as JwtPayload;
    } catch (jwtError) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }
    
    // Make sure we have a userID and it's parsed as an integer
    const userID = tokenData.userID ? parseInt(tokenData.userID) : null;
    
    if (!userID) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    // Find all comments from this user
    try {
      const comments = await prisma.modelCreationComments.findMany({
        where: { 
          userID: userID
        },
        include: {
          creation: {
            select: {
              creationID: true,
              title: true,
              slug: true,
              imageUrl: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });
      
      
      // Format the comments for the frontend
      const formattedComments = comments.map(comment => ({
        id: comment.creationCommentID,
        content: comment.creationCommentContent,
        createdAt: comment.createdAt.toISOString(),
        creationId: comment.creationID,
        creationTitle: comment.creation.title,
        creationSlug: comment.creation.slug
      }));
      
      return NextResponse.json({ comments: formattedComments });
    } catch (prismaError) {
      // As a fallback, return empty array instead of error
      return NextResponse.json({ comments: [] });
    }
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch user comments" }, { status: 500 });
  }
}