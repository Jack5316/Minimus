import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ creationId: string }> }
) {
  try {
    const { creationId } = await params;
    
    const creation = await prisma.modelCreation.findUnique({
      where: { creationID: parseInt(creationId) },
      include: {
        user: true,
        _count: {
          select: {
            comments: true,
            upvotes: true
          }
        }
      }
    });

    if (!creation) {
      return NextResponse.json({ error: "Creation not found" }, { status: 404 });
    }

    return NextResponse.json(creation);
  } catch (error) {
    console.error("Failed to fetch creation:", error);
    if (error instanceof Error) {
      console.error("Error details:", error.message);
    }
    return NextResponse.json(
      { error: "Failed to fetch creation" },
      { status: 500 }
    );
  }
}