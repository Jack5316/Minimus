import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json({ user: null });
    }

    // Verify the JWT token
    const tokenData = jwt.verify(sessionToken, process.env.JWT_SECRET || "dev_secret") as any;

    // Handle both old and new token formats
    const username = tokenData.username;
    
    // If the token has all the data we need, use it directly
    if (tokenData.email && tokenData.userRole) {
      return NextResponse.json({
        user: {
          username: tokenData.username,
          email: tokenData.email,
          userRole: tokenData.userRole,
          isBanned: tokenData.isBanned,
          isModerator: tokenData.isModerator,
        }
      });
    }
    
    // Otherwise, fetch from database
    const user = await prisma.minimisUser.findUnique({
      where: { username }
    });

    if (!user) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({
      user: {
        username: user.username,
        email: user.email,
        userRole: user.userRole,
        isBanned: user.isBanned,
        isModerator: user.isModerator,
      }
    });

  } catch (error) {
    console.error("User fetch error:", error);
    return NextResponse.json({ user: null });
  }
}