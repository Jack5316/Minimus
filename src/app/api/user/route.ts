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
    const user = jwt.verify(sessionToken, process.env.JWT_SECRET || "dev_secret") as {
      username: string;
      userRole: string;
      isBanned: boolean;
      isModerator: boolean;
    };

    //console.log("Bobby found:", user);

    return NextResponse.json({user: {
      username: user.username,
      userRole: user.userRole,
      isBanned: user.isBanned,
      isModerator: user.isModerator,
    }});

  } catch (error) {
    console.error("User fetch error:", error);
    return NextResponse.json({ user: null });
  }
}
