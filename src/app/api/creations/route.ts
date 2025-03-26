import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import * as z from "zod";

// Helper function to sanitize HTML content
function sanitizeHtml(html: string): string {
  // First, strip all HTML tags completely
  let text = html.replace(/<[^>]*>/g, '');

  // Then decode HTML entities
  text = text.replace(/&nbsp;/g, ' ')
             .replace(/&amp;/g, '&')
             .replace(/&lt;/g, '<')
             .replace(/&gt;/g, '>')
             .replace(/&quot;/g, '"')
             .replace(/&#039;/g, "'");

  // Remove any extra whitespace
  text = text.replace(/\s+/g, ' ').trim();

  return text;
}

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

const creationSchema = z.object({
  title: z.string().min(3).max(150),
  description: z.string().min(10),
  summary: z.string().min(10).max(400),
  modelId: z.string().min(1),
  licenseId: z.string().min(1),
});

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

    // Add debug logging
    console.log('Description length:', body.description?.length || 0);
    console.log('Description preview:', body.description?.substring(0, 100) + '...');
    console.log('Summary length:', body.summary?.length || 0);
    console.log('Prompts used length:', body.promptsUsed?.length || 0);
    console.log('Image URL length:', body.imageUrl?.length || 0);

    // Store this for error handling later
    let generatedBaseSlug = '';
    let validationData = null;

    // 4. Validate the request body
    const validationResult = creationSchema.safeParse(body);

    if (!validationResult.success) {
      console.error('Validation error:', validationResult.error.format());
      return NextResponse.json(
        { error: "Invalid data", details: validationResult.error.format() },
        { status: 400 }
      );
    }

    // Title length validation
    if (body.title && body.title.length > 150) {
      console.error('Title too long:', body.title.length);
      return NextResponse.json(
        { error: "Title too long, maximum 150 characters" },
        { status: 400 }
      );
    }

    const data = validationResult.data;
    validationData = data;

    // 5. Generate and ensure unique slug
    const baseSlug = generateSlug(data.title);
    generatedBaseSlug = baseSlug;
    console.log('Generated slug:', baseSlug, 'Length:', baseSlug.length);

    // Truncate slug if too long
    let slugToUse = baseSlug;
    if (slugToUse.length > 45) { // Leave room for uniqueness suffix
      slugToUse = slugToUse.substring(0, 45);
      console.log('Truncated slug:', slugToUse);
    }

    const uniqueSlug = await ensureUniqueSlug(slugToUse);
    console.log('Final unique slug:', uniqueSlug, 'Length:', uniqueSlug.length);

    // 6. Create the creation with required fields from our schema
    const creationData = {
      title: data.title,
      description: sanitizeHtml(data.description),
      summary: data.summary,
      slug: uniqueSlug,
      modelID: parseInt(data.modelId),
      userID: userID,
      licenseId: parseInt(data.licenseId),
      promptsUsed: "Not specified",
      imageUrl: "https://placehold.co/600x400",
    };

    // Log the exact data being sent to Prisma
    console.log('Creation data being sent:', {
      title: creationData.title,
      titleLength: creationData.title.length,
      slug: creationData.slug,
      slugLength: creationData.slug.length,
      description: creationData.description.substring(0, 100) + '...',
      descriptionLength: creationData.description.length,
      summary: creationData.summary,
      summaryLength: creationData.summary.length,
      promptsUsed: creationData.promptsUsed,
      promptsUsedLength: creationData.promptsUsed.length,
      imageUrl: creationData.imageUrl,
      imageUrlLength: creationData.imageUrl.length,
    });

    const creation = await prisma.modelCreation.create({
      data: creationData
    });

    // 7. Return the creation data
    return NextResponse.json({
      success: true,
      slug: creation.slug,
    });

  } catch (error: any) {
    console.error("Creation error:", error);

    // Add detailed error logging
    if (error.code === 'P2000') {
      // This is a Prisma error for value too long for column
      console.error('Database field length error:', error);

      // Try to extract information from the error message
      const errorMessage = error.message || '';
      const columnMatch = errorMessage.match(/Column: `([^`]+)`/);
      const column = columnMatch ? columnMatch[1] : 'unknown';

      return NextResponse.json(
        {
          error: "One of the fields is too long",
          details: `The field "${column}" is too long for the database column.`,
          message: error.message
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error: "Failed to create creation",
        details: error.message,
        code: error.code
      },
      { status: 500 }
    );
  }
}
