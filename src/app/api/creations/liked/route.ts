import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");

    if (!username) {
      return NextResponse.json({ error: "Username is required" }, { status: 400 });
    }

    // Get the corresponding user
    const user = await prisma.minimisUser.findUnique({
      where: { username }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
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