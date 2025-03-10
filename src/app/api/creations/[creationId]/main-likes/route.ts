import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {

    const data = await req.json();
    const creationID = data.creationID;
    const userID = data.userID;
    const liked = data.liked;

    console.log(data);
    
    const upvoteData = await prisma.modelCreationUpvote.upsert({
      where: { userID_creationID: { creationID: creationID, userID: userID } },  // Unique key for finding the record
      update: { isLiked: liked },  // Update the `isLiked` field
      create: { creationID: creationID, userID: userID, isLiked: liked },  // Create a new record if it doesn't exist
    });

    console.log("Is it liked?", upvoteData.isLiked)

    const count = await prisma.modelCreationUpvote.count({
      where: {
        creationID: creationID,
        isLiked: true, // Ensure we're only counting the "liked" records
      },
    });    

    console.log("You have liked this post:", upvoteData.isLiked)
    console.log("current count", count)
    
    return NextResponse.json({ count: count, isLiked: upvoteData.isLiked });

  } catch (error) {
    console.error("Failed to like:", error);
    // if (error instanceof Error) {
    //   console.error("Error details:", error.message);
    // }
    return NextResponse.json(
      { error: "Failed to like" },
      { status: 500 }
    );
  }
}
