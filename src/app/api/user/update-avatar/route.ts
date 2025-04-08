import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { verify } from "jsonwebtoken";

// Get user from JWT token
async function getUserFromToken() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;
  
  if (!token) {
    return null;
  }
  
  try {
    const decoded = verify(token, process.env.JWT_SECRET || "dev_secret");
    return typeof decoded === "object" && decoded.email ? decoded.email : null;
  } catch (error) {
    console.error("JWT verification error:", error);
    return null;
  }
}

export async function POST(request: Request) {
  try {
    // Get user email from JWT token
    const userEmail = await getUserFromToken();
    
    if (!userEmail) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { avatarType, avatarValue, userID } = await request.json();

    // Validate inputs
    if (!avatarType) {
      return NextResponse.json({ error: "Avatar type is required" }, { status: 400 });
    }

    // Find user by email or userID
    const user = await prisma.minimisUser.findFirst({
      where: userID ? { userID } : { email: userEmail as string },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    
    // Process avatar value based on type
    const updateData: Record<string, string> = { avatarType };
    
    // For emoji style (Notion-like) avatars
    if (avatarType === 'notionStyle' && typeof avatarValue === 'object') {
      updateData.avatarColor = avatarValue.color || '';
      updateData.avatarEmoji = avatarValue.emoji || '';
      updateData.avatarValue = `${avatarValue.color}|${avatarValue.emoji}`;
    } 
    // For other avatar types
    else if (typeof avatarValue === 'string') {
      updateData.avatarValue = avatarValue;
    }

    // Update user
    await prisma.minimisUser.update({
      where: { userID: user.userID },
      data: updateData,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating avatar:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}