import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

type DecodedToken = {
  userID: string | number;
  [key: string]: unknown;
};
export async function GET() {
  // Get user from session token
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let tokenData: DecodedToken;
  try {
    tokenData = jwt.verify(sessionToken, process.env.JWT_SECRET || "dev_secret") as DecodedToken;
  } catch (jwtError) {
    console.error("JWT verification error:", jwtError);
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }
  
  // Make sure we have a userID and it's parsed as an integer
  const userId = tokenData.userID ? parseInt(tokenData.userID as string) : null;
  
  if (!userId) {
    return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
  }

  try {
    // Find the latest application for this user
    const application = await prisma.moderatorApplication.findFirst({
      where: {
        userId: userId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!application) {
      return NextResponse.json({ status: null }, { status: 200 });
    }

    return NextResponse.json({ status: application.status }, { status: 200 });
  } catch (error) {
    console.error("Error checking moderator application status:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}