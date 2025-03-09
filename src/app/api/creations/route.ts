import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");

    if (!username) {
      return NextResponse.json({ error: "Username is required" }, { status: 400 });
    }

    // First, get the corresponding user
    const user = await prisma.minimisUser.findUnique({
      where: { username }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Find the user's creations
    const creations = await prisma.modelCreation.findMany({
      where: { userID: user.userID },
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