import { NextResponse, NextRequest } from "next/server";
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

export async function POST(

  req: NextRequest,

  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  // Get the application ID from the URL

  const applicationId = parseInt(id);
  if (isNaN(applicationId)) {
    return NextResponse.json({ error: "Invalid application ID" }, { status: 400 });
  }

  // Get user from session token
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    return NextResponse.json({ error: "You must be logged in to review applications" }, { status: 401 });
  }

  // Verify the JWT token
  interface TokenData {
    userID: string;
  }

  let tokenData;
  try {

    tokenData = jwt.verify(sessionToken, process.env.JWT_SECRET || "dev_secret") as TokenData;

  } catch (jwtError) {
    console.error("JWT verification error:", jwtError);
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }
  
  // Make sure we have a userID and it's parsed as an integer
  const reviewerId = tokenData.userID ? parseInt(tokenData.userID) : null;
  
  if (!reviewerId) {
    return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
  }

  try {
    // Check if the reviewer is an admin
    const reviewer = await prisma.minimisUser.findUnique({
      where: { userID: reviewerId },
    });

    if (!reviewer) {
      return NextResponse.json({ error: "Reviewer not found" }, { status: 404 });
    }

    if (!reviewer.isAdmin) {
      return NextResponse.json({ error: "You do not have permission to review applications" }, { status: 403 });
    }

    // Check if the application exists and is pending
    const application = await prisma.moderatorApplication.findUnique({
      where: { id: applicationId },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    if (application.status !== "pending") {
      return NextResponse.json({ error: "This application has already been reviewed" }, { status: 400 });
    }

    // Parse the request body
    const { status } = await request.json();

    // Validate the status
    if (status !== "approved" && status !== "rejected") {
      return NextResponse.json({ error: "Invalid status. Must be 'approved' or 'rejected'" }, { status: 400 });
    }

    // Update the application
    const updatedApplication = await prisma.moderatorApplication.update({
      where: { id: applicationId },
      data: {
        status,
        reviewedAt: new Date(),
        reviewedById: reviewerId,
      },
    });

    // If approved, update the user's moderator status
    if (status === "approved") {
      await prisma.minimisUser.update({
        where: { userID: application.userId },
        data: {
          isModerator: true,
        },
      });
    }

    return NextResponse.json({ 
      success: true, 
      application: updatedApplication 
    }, { status: 200 });
  } catch (error) {
    console.error("Error reviewing moderator application:", error);
    return NextResponse.json({ error: "An error occurred while reviewing the application" }, { status: 500 });
  }
}