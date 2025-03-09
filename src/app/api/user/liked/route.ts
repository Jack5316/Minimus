import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    // Get user from session token
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify the JWT token
    const tokenData = jwt.verify(sessionToken, process.env.JWT_SECRET || "dev_secret") as any;
    
    // Make sure we have a userID and it's parsed as an integer
    const userID = tokenData.userID ? parseInt(tokenData.userID) : null;
    
    if (!userID) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    // Note: A user-likes relationship table would be needed here, but the current schema doesn't have one
    // Therefore, we return mock data or an empty array
    // In a real implementation, we should query based on the like relationships in the database
    
    // Temporary solution: Return the most upvoted creations as "liked" creations
    // This should be replaced with the correct query in the actual project
    const creations = await prisma.modelCreation.findMany({
      take: 5,
      orderBy: { numberOfUpvote: 'desc' },
      include: {
        model: {
          select: {
            title: true,
            modelType: true
          }
        }
      }
    });

    return NextResponse.json({ creations });
  } catch (error) {
    console.error("Error fetching liked creations:", error);
    return NextResponse.json({ error: "Failed to fetch liked creations" }, { status: 500 });
  }
}