import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

// Helper function to generate a URL-friendly slug
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Helper function to ensure slug uniqueness
async function ensureUniqueSlug(baseSlug: string): Promise<string> {
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await prisma.modelCreation.findUnique({
      where: { slug },
    });

    if (!existing) {
      return slug;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

export async function POST(req: Request) {
  try {
    // 1. Get and verify the session token
    const cookiesList = await cookies();
    const token = cookiesList.get("session")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    // 2. Verify the token and get the user ID
    const user = jwt.verify(token, process.env.JWT_SECRET!) as { userID: string | number };
    const userID = typeof user.userID === 'string' ? parseInt(user.userID) : user.userID;

    if (isNaN(userID)) {
      return NextResponse.json(
        { error: "Invalid user ID" },
        { status: 400 }
      );
    }

    // 3. Parse the request body
    const body = await req.json();
    const { title, description, modelId, licenseId } = body;

    // 4. Validate required fields
    if (!title || !description || !modelId || !licenseId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 5. Generate and ensure unique slug
    const baseSlug = generateSlug(title);
    const uniqueSlug = await ensureUniqueSlug(baseSlug);

    // 6. Create the creation with required fields from our schema
    const creation = await prisma.modelCreation.create({
      data: {
        title,
        description,
        slug: uniqueSlug,
        summary: description.slice(0, 400),
        modelID: parseInt(modelId),
        userID: userID,
        licenseId: parseInt(licenseId),
        promptsUsed: "Not specified",
        imageUrl: "https://placehold.co/600x400",
        // Fields with default values in schema:
        // numberOfUpvote, numberOfDownvote, downloads, views, featured, timePosted
      },
    });

    // 7. Return the creation data
    return NextResponse.json({
      success: true,
      slug: creation.slug,
    });

  } catch (error) {
    console.error("Creation error:", error);
    return NextResponse.json(
      { error: "Failed to create creation" },
      { status: 500 }
    );
  }
}
