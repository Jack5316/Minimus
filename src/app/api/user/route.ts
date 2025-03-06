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
    const decoded = jwt.verify(sessionToken, process.env.JWT_SECRET || "dev_secret") as {
      userID: string;
    };

    // Get user from database
    const user = await prisma.minimisUser.findUnique({
      where: { userID: parseInt(decoded.userID) },
      select: {
        username: true,
        userRole: true,
        isModerator: true,
        isBanned: true,
      },
    });

    return NextResponse.json({ user });
  } catch (error) {
    console.error("User fetch error:", error);
    return NextResponse.json({ user: null });
  }
}
