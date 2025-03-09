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

    //Add debug logging
    console.log("Session token in /api/user:", sessionToken);

    // Verify the JWT token
    const decoded = jwt.verify(sessionToken, process.env.JWT_SECRET || "dev_secret") as {
      userID: string;
      username: string;
      userRole: string;
      isBanned: boolean;
      isModerator: boolean;
    };

    // Add debug logging
    console.log("Decoded user in /api/user:", decoded);

    return NextResponse.json({
      user: {
        userID: parseInt(decoded.userID),
        username: decoded.username,
        userRole: decoded.userRole,
        isBanned: decoded.isBanned,
        isModerator: decoded.isModerator,
      }
    });

  } catch (error) {
    console.error("User fetch error:", error);
    return NextResponse.json({ error: 'Failed to retrieve user' }, { status: 500 });
  }
}
