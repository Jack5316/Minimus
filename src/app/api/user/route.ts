import { NextResponse } from "next/server";
import { cookies } from "next/headers";
// import jwt from "jsonwebtoken"; // Not used in this file
import { prisma } from "@/lib/prisma";
import { verifyJwtWithFallback } from "@/lib/jwt-utils";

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

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    //Add debug logging
    //console.log("Session token in /api/user:", sessionToken);

    // Verify the JWT token with error handling
    let tokenData: JwtPayload;
    try {
      tokenData = verifyJwtWithFallback<JwtPayload>(sessionToken);
    } catch (error) {
      console.error("Authentication failed:", error);
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    // Extract user data directly from the token
    // Make sure userID is parsed as an integer
    const userID = tokenData.userID ? parseInt(tokenData.userID) : null;
    const email = tokenData.email || "";

    // The JWT token doesn't contain the avatar information,
    // so we need to fetch the complete user from the database
    if (userID) {
      const dbUser = await prisma.minimisUser.findUnique({
        where: { userID },
      });

      if (dbUser) {
        //console.log("Found user in database:", dbUser);

        return NextResponse.json({
          user: {
            userID: dbUser.userID,
            username: dbUser.username,
            email: dbUser.email || "",
            userRole: dbUser.userRole,
            isBanned: dbUser.isBanned || false,
            isModerator: dbUser.isModerator || false,
            isAdmin: dbUser.isAdmin || false,
            avatarColor: dbUser.avatarColor || null,
            avatarEmoji: dbUser.avatarEmoji || null,
            avatarType: dbUser.avatarType || null,
            avatarValue: dbUser.avatarValue || null,
          }
        });
      }
    }

    // Fallback to token data if user not found in database
    //console.log("User not found in database, using token data");
    return NextResponse.json({
      user: {
        userID: userID,
        username: tokenData.username,
        email: email,
        userRole: tokenData.userRole || tokenData.role, // Handle both formats
        isBanned: tokenData.isBanned || false,
        isModerator: tokenData.isModerator || false,
        isAdmin: tokenData.isAdmin || false,
      }
    });

  } catch (error) {
    console.error("User fetch error:", error);
    return NextResponse.json({ error: 'Failed to retrieve user' }, { status: 500 });
  }
}