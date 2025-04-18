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

    console.log("Session token in /api/user/liked:", sessionToken ? "Token exists" : "No token");

    if (!sessionToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify the JWT token
    let tokenData;
    try {
      tokenData = jwt.verify(sessionToken, process.env.JWT_SECRET || "dev_secret") as JwtPayload;
      console.log("Token verified, userID:", tokenData.userID);
    } catch (jwtError) {
      console.error("JWT verification error:", jwtError);
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }
    
    // Make sure we have a userID and it's parsed as an integer
    const userID = tokenData.userID ? parseInt(tokenData.userID) : null;
    
    if (!userID) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    console.log("Fetching liked creations for user ID:", userID);
    
    // Find all creations that this user has liked
    try {
      // Using the ModelCreationUpvote table to get the liked creations
      const likes = await prisma.modelCreationUpvote.findMany({
        where: { 
          userID: userID,
          isLiked: true  // Only get upvotes where isLiked is true
        },
        include: {
          creation: true,
            // include: {
            //   model: {
            //     select: {
            //       title: true,
            //       modelType: true
            //     }
            //   }
            // }
          },
        }
      );
      
      console.log(`Found ${likes.length} liked creations`);
      console.log("Likes data:", likes);
      
      // Extract the creations from the likes
      const creations = likes.map(like => like.creation);
      
      console.log("Returning creations with id:", creations.map(c => c.creationID));
      
      return NextResponse.json({ creations });
    } catch (prismaError) {
      console.error("Prisma error fetching liked creations:", prismaError);
      
      // As a fallback, return empty array instead of error
      console.log("Returning empty array as fallback");
      return NextResponse.json({ creations: [] });
    }
  } catch (error) {
    console.error("Error fetching liked creations:", error);
    return NextResponse.json({ error: "Failed to fetch liked creations" }, { status: 500 });
  }
}