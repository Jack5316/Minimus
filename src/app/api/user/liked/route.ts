import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserCookieData } from "@/actions/user/cookie/getUserCookieData"; 

export const dynamic = 'force-dynamic'; // Disable caching for this route

export async function GET() {
  try {
    // Get user from session using getUserCookieData for consistency
    const userData = await getUserCookieData();
    
    if (!userData || !userData.userID) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    // Make sure we have a userID and it's parsed as an integer
    const userID = parseInt(userData.userID);
    
    
    try {
      // Get both liked creations and models
      // 1. Get liked creations
      const creationLikes = await prisma.modelCreationUpvote.findMany({
        where: { 
          userID: userID,
          isLiked: true  // Only get upvotes where isLiked is true
        },
        include: {
          creation: true,
        },
      });
      
      // 2. Get liked models
      const modelLikes = await prisma.modelUpvote.findMany({
        where: {
          userID: userID,
          isLiked: true
        },
        include: {
          model: true,
        },
      });
      
      
      
      
      // Extract the creations from the likes
      const creations = creationLikes.map(like => ({
        ...like.creation,
        type: 'creation' // Add type to distinguish between creation and model
      }));
      
      // Extract the models and format them to match the expected structure
      const models = modelLikes.map(like => {
        
        if (!like.model) {
          console.error(`Error: Model data missing for model like ${like.modelID}`);
          return null; // Skip this item if model data is missing
        }
        
        
        const formattedModel = {
          creationID: like.model.modelID, // Map modelID to creationID for compatibility
          title: like.model.title || "Untitled Model",
          slug: like.model.slug || `model-${like.model.modelID}`,
          summary: like.model.summary || "No description available",
          imageUrl: like.model.imageUrl || "/gallery-placeholder.svg",
          type: 'model', // Add type to distinguish between creation and model
          url: `/models/${like.model.slug}`, // Add direct URL to ensure proper navigation
          id: like.model.modelID // Add ID directly to support different rendering paths
        };
        
        console.log(`Formatted model data for profile page:`, formattedModel);
        return formattedModel;
      }).filter(item => item !== null); // Filter out any null items
      
      // Combine both types
      const allLikedContent = [...creations, ...models];
      
      
      return NextResponse.json({ creations: allLikedContent });
    } catch (prismaError) {
      console.error("Prisma error fetching liked content:", prismaError);
      
      // As a fallback, return empty array instead of error
      return NextResponse.json({ creations: [] });
    }
  } catch (error) {
    console.error("Error fetching liked creations:", error);
    return NextResponse.json({ error: "Failed to fetch liked creations" }, { status: 500 });
  }
}