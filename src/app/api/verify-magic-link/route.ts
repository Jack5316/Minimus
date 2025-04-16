// app/api/verify-magic-link/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function GET(request: Request) {
  try {
    console.log("Verifying magic link...");
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");
    console.log("Token received:", token);

    if (!token) {
      return NextResponse.redirect("/login?error=missing-token");
    }

    // Find the magic link
    const magicLink = await prisma.magicLink.findUnique({ where: { token } });
    if (!magicLink || magicLink.used) {
      return NextResponse.redirect("/login?error=invalid-token");
    }

    // Mark it as used
    await prisma.magicLink.update({
      where: { token },
      data: { used: true },
    });

    // Find the user
    const user = await prisma.minimisUser.findUnique({
      where: { email: magicLink.email },
    });

    if (!user) {
      return NextResponse.redirect("/login?error=user-not-found");
    }

    console.log("User found:", user);
    console.log("Setting session cookie...");

    // Create a JWT with user info (ID + role) - using consistent field names
    const sessionToken = jwt.sign(
      { 
        userID: user.userID.toString(), 
        userRole: user.userRole,
        username: user.username,
        email: user.email,
        isBanned: user.isBanned,
        isModerator: user.isModerator,
        avatarEmoji: user.avatarEmoji || null,
        avatarColor: user.avatarColor || null,
      },
      process.env.JWT_SECRET! || "dev_secret",
      { expiresIn: "7d" }
    );

    // Set the cookie and redirect to profile
    const response = NextResponse.redirect(new URL("/profile", request.url));
    const cookieStore = await cookies();
    cookieStore.set("session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    console.error("Verify Magic Link error:", error);
    return NextResponse.redirect(new URL("/login?error=verification-failed", request.url));
  }
}