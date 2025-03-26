import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

interface JwtPayload {
  userID: string;
}

export async function GET() {
  try {
    // Get user from session token
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify the JWT token
    const tokenData = jwt.verify(sessionToken, process.env.JWT_SECRET || "dev_secret") as JwtPayload;
    
    // Make sure we have a userID and it's parsed as an integer
    const userID = tokenData.userID ? parseInt(tokenData.userID) : null;
    
    if (!userID) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    // Query creations directly using the userID from the token
    const creations = await prisma.modelCreation.findMany({
      where: { userID: userID },
      orderBy: { timePosted: 'desc' },
      include: {
        model: {
          select: {
            title: true,
            modelType: true
          }
        }
      }
    });

    return NextResponse.json({ creations });
  } catch (error) {
    console.error("Error fetching user creations:", error);
    return NextResponse.json({ error: "Failed to fetch creations" }, { status: 500 });
  }
}