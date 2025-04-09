import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function GET() {
  // Get user from session token
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    return NextResponse.json({ error: "You must be logged in to view applications" }, { status: 401 });
  }
  type DecodedToken = {
    userID: string | number;
    [key: string]: unknown; // in case there are other fields
  };
  
  // Verify the JWT token
  let tokenData: DecodedToken;
  try {
    tokenData = jwt.verify(sessionToken, process.env.JWT_SECRET || "dev_secret") as unknown as DecodedToken;
  } catch (jwtError) {
    console.error("JWT verification error:", jwtError);
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }
  
  // Make sure we have a userID and it's parsed as an integer
  const userId = tokenData.userID ? parseInt(tokenData.userID) : null;
  
  if (!userId) {
    return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
  }

  try {
    // Check if the user is an admin
    const user = await prisma.minimisUser.findUnique({
      where: { userID: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!user.isAdmin) {
      return NextResponse.json({ error: "You do not have permission to view applications" }, { status: 403 });
    }

    // Get all moderator applications with user details
    const applications = await prisma.moderatorApplication.findMany({
      include: {
        user: {
          select: {
            userID: true,
            username: true,
            avatarColor: true,
            avatarEmoji: true,
          },
        },
      },
      orderBy: [
        { status: "asc" }, // pending first
        { createdAt: "desc" }, // newest first
      ],
    });

    // Transform the data to a more frontend-friendly format
    const formattedApplications = applications.map((app) => ({
      id: app.id,
      userId: app.userId,
      username: app.user.username,
      reason: app.reason,
      status: app.status,
      createdAt: app.createdAt.toISOString(),
      avatarColor: app.user.avatarColor,
      avatarEmoji: app.user.avatarEmoji,
    }));

    return NextResponse.json({ applications: formattedApplications }, { status: 200 });
  } catch (error) {
    console.error("Error fetching moderator applications:", error);
    return NextResponse.json({ error: "An error occurred while fetching applications" }, { status: 500 });
  }
}