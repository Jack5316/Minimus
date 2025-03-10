import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    console.log("Received like data:", data);
    
    if (!data.creationID || !data.userID) {
      console.error("Missing required fields:", data);
      return NextResponse.json(
        { error: "Missing creationID or userID" },
        { status: 400 }
      );
    }
    
    const creationID = parseInt(data.creationID);
    const userID = parseInt(data.userID);
    const liked = data.liked === true; // Ensure it's a boolean

    // Verify the creation exists
    const creationExists = await prisma.modelCreation.findUnique({
      where: { creationID: creationID }
    });

    if (!creationExists) {
      console.error("Creation not found:", creationID);
      return NextResponse.json(
        { error: "Creation not found" },
        { status: 404 }
      );
    }

    // Verify the user exists
    const userExists = await prisma.minimisUser.findUnique({
      where: { userID: userID }
    });

    if (!userExists) {
      console.error("User not found:", userID);
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    console.log(`Processing like: creationID=${creationID}, userID=${userID}, liked=${liked}`);
    
    // Upsert the like record
    const upvoteData = await prisma.modelCreationUpvote.upsert({
      where: { 
        userID_creationID: { 
          creationID: creationID, 
          userID: userID 
        } 
      },
      update: { isLiked: liked },
      create: { 
        creationID: creationID, 
        userID: userID, 
        isLiked: liked 
      },
    });

    console.log("Upvote operation result:", upvoteData);

    // Get the updated count
    const count = await prisma.modelCreationUpvote.count({
      where: {
        creationID: creationID,
        isLiked: true,
      },
    });    

    console.log(`Like status updated: isLiked=${upvoteData.isLiked}, total likes=${count}`);
    
    return NextResponse.json({ 
      success: true,
      count: count, 
      isLiked: upvoteData.isLiked 
    });

  } catch (error) {
    console.error("Failed to process like:", error);
    if (error instanceof Error) {
      console.error("Error details:", error.message);
      return NextResponse.json(
        { error: `Failed to like: ${error.message}` },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { error: "Failed to like - unknown error" },
      { status: 500 }
    );
  }
}
