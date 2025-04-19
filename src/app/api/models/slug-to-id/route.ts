import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    // Get the slug from the URL query parameters
    const url = new URL(request.url);
    const slug = url.searchParams.get("slug");

    if (!slug) {
      return NextResponse.json(
        { error: "Slug parameter is required" },
        { status: 400 }
      );
    }

    // Find the model by slug
    const model = await prisma.model.findUnique({
      where: { slug },
      select: { modelID: true }
    });

    if (!model) {
      return NextResponse.json(
        { error: "Model not found" },
        { status: 404 }
      );
    }

    // Return the model ID
    return NextResponse.json({
      modelID: model.modelID
    });
  } catch (error) {
    console.error("Error getting model ID from slug:", error);
    return NextResponse.json(
      { error: "Failed to get model ID" },
      { status: 500 }
    );
  }
}
