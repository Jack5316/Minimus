import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import * as z from "zod"
import { cookies } from "next/headers"
import jwt from "jsonwebtoken"
import { InteractionType, SizeType, DifficultyType } from "@prisma/client";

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
    const existing = await prisma.model.findUnique({
      where: { slug },
    });

    if (!existing) {
      return slug;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

const modelSchema = z.object({
  title: z.string().min(3).max(50),
  repoLink: z.string().url().min(1),
  summary: z.string().min(10).max(400),
  fullDescription: z.string().min(10),
  ethicalUse: z.string().min(10),
  licenseId: z.string().min(1),
  modelType: z.string().min(1),
  modelSize: z.string().min(1),
  modelDifficulty: z.string().min(1),
})

export async function POST(request: Request) {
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
    const body = await request.json()

    // Add debug logging
    console.log('Description length:', body.fullDescription?.length || 0)
    console.log('Description preview:', body.fullDescription?.substring(0, 100) + '...')

    // 4. Validate the request body
    const validationResult = modelSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { error: "Invalid data", details: validationResult.error.format() },
        { status: 400 }
      )
    }

    const data = validationResult.data

    // 5. Generate and ensure unique slug if needed
    const baseSlug = generateSlug(data.title);
    // console log the baseSlug
    console.log('Generated slug:', baseSlug, 'Length:', baseSlug.length);

    // Truncate slug if too long
    let slugToUse = baseSlug;
    if (slugToUse.length > 45) { // Leave room for uniqueness suffix
      slugToUse = slugToUse.substring(0, 45);
      console.log('Truncated slug:', slugToUse);
    }

    const uniqueSlug = await ensureUniqueSlug(slugToUse);
    console.log('Final unique slug:', uniqueSlug, 'Length:', uniqueSlug.length);

    // let slug = data.slug;
    // if (!slug) {
    //   const baseSlug = generateSlug(data.title);
    //   slug = await ensureUniqueSlug(baseSlug);
    // }

    // 6. Create the model
    const model = await prisma.model.create({
      data: {
        title: data.title,
        slug: uniqueSlug,
        userID: userID,
        repoLink: data.repoLink,
        summary: data.summary,
        fullDescription: data.fullDescription,
        ethicalUse: data.ethicalUse,
        modelType: data.modelType as InteractionType, // Cast to the enum type
        modelSize: data.modelSize as SizeType, // Cast to the enum type
        modelDifficulty: data.modelDifficulty as DifficultyType, // Cast to the enum type

        // Set default values for other required fields
        tagline: data.title,
        hardwareReqs: "Standard",
        instructions: [],
        exampleUsage: "",
        additionalResources: [],
        demoMediaUrl: "",
        useCases: [],
        downloadFilePath: "",
        videoFilePath: "",
        imageUrl: "https://placehold.co/600x400",
      },
    })

    // 7. Return the model data
    return NextResponse.json({
      success: true,
      slug: model.slug
    })

  } catch (error) {
    console.error("Error creating model:", error)
    return NextResponse.json(
      { error: "Failed to create model" },
      { status: 500 }
    )
  }
}
