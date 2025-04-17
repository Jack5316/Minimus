import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

interface JwtPayload {
  userID: string;
  email?: string;
  username?: string;
  userRole?: string;
  role?: string;
  isBanned?: boolean;
  isModerator?: boolean;
  isAdmin?: boolean;
}

export async function POST(req: NextRequest) {
  // Get user from session token
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    return NextResponse.json({ error: "You must be logged in to apply for moderator status" }, { status: 401 });
  }

  interface TokenData {
    userID: string;
  }

  // Verify the JWT token
  let tokenData;
  try {

    tokenData = jwt.verify(sessionToken, process.env.JWT_SECRET || "dev_secret") as TokenData;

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
    // Check if the user exists
    const user = await prisma.minimisUser.findUnique({
      where: { userID: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check if user is already a moderator
    if (user.isModerator) {
      return NextResponse.json({ error: "You are already a moderator" }, { status: 400 });
    }

    // Check if user already has a pending application
    const existingApplication = await prisma.moderatorApplication.findFirst({
      where: {
        userId: userId,
        status: "pending",
      },
    });

    if (existingApplication) {
      return NextResponse.json({ error: "You already have a pending application" }, { status: 400 });
    }

    // Parse the request body
    const { reason, agreedToTerms1, agreedToTerms2 } = await req.json();

    // Validate input
    if (!reason || typeof reason !== "string" || reason.trim() === "") {
      return NextResponse.json({ error: "Please provide a reason for your application" }, { status: 400 });
    }

    if (!agreedToTerms1 || !agreedToTerms2) {
      return NextResponse.json({ error: "You must agree to all terms to apply" }, { status: 400 });
    }

    // Create the application
    const application = await prisma.moderatorApplication.create({
      data: {
        userId,
        reason,
        agreedToTerms1,
        agreedToTerms2,
      },
    });

    return NextResponse.json({ success: true, application }, { status: 201 });
  } catch (error) {
    console.error("Error creating moderator application:", error);
    return NextResponse.json({ error: "An error occurred while processing your application" }, { status: 500 });
  }
}