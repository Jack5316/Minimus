import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import { RoleType } from "@prisma/client";

interface UpdateProfileBody {
  email: string;
  userRole: RoleType;
  username: string;
}

export async function PUT(request: Request) {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify the JWT token
    const tokenData = jwt.verify(sessionToken, process.env.JWT_SECRET || "dev_secret") as any;
    
    // Get the current user
    const currentUser = await prisma.minimisUser.findUnique({
      where: { username: tokenData.username }
    });

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get the update data
    const body = await request.json() as UpdateProfileBody;
    const { email, userRole, username } = body;

    // Check if the new username is already taken by another user
    if (username !== currentUser.username) {
      const existingUserWithUsername = await prisma.minimisUser.findUnique({
        where: { username }
      });

      if (existingUserWithUsername) {
        return NextResponse.json({ 
          error: "This username is already taken. Please choose another one." 
        }, { status: 409 });
      }
    }

    // Check if the new email is already taken by another user
    if (email !== currentUser.email) {
      const existingUserWithEmail = await prisma.minimisUser.findUnique({
        where: { email }
      });

      if (existingUserWithEmail) {
        return NextResponse.json({ 
          error: "This email is already associated with another account." 
        }, { status: 409 });
      }
    }

    // Update the user
    const updatedUser = await prisma.minimisUser.update({
      where: { userID: currentUser.userID },
      data: {
        email,
        userRole,
        username,
      }
    });

    // Create a new token with updated information
    const newToken = jwt.sign(
      { 
        userID: updatedUser.userID.toString(), 
        userRole: updatedUser.userRole,
        username: updatedUser.username,
        email: updatedUser.email,
        isBanned: updatedUser.isBanned,
        isModerator: updatedUser.isModerator
      },
      process.env.JWT_SECRET! || "dev_secret",
      { expiresIn: "7d" }
    );

    // Update the cookie
    cookieStore.set("session", newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return NextResponse.json({ 
      success: true, 
      user: {
        username: updatedUser.username,
        email: updatedUser.email,
        userRole: updatedUser.userRole,
      }
    });

  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}