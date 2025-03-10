import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Add debug logging
    //console.log("Session token in /api/user:", sessionToken);

    // Verify the JWT token
    const tokenData = jwt.verify(sessionToken, process.env.JWT_SECRET || "dev_secret") as any;

    // Return user data directly from the token
    return NextResponse.json({
      user: {
        userID: parseInt(tokenData.userID),
        username: tokenData.username,
        email: tokenData.email || "",
        userRole: tokenData.userRole || tokenData.role, // Handle both formats
        isBanned: tokenData.isBanned || false,
        isModerator: tokenData.isModerator || false,

      }
    });

  } catch (error) {
    console.error("User fetch error:", error);
    return NextResponse.json({ error: 'Failed to retrieve user' }, { status: 500 });
  }
}