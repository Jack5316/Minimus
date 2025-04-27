import { PrismaClient } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { getUserCookieData } from '@/actions/user/cookie/getUserCookieData';

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    // Get user data from session
    const userData = await getUserCookieData();
    
    if (!userData || !userData.userID) {
      return NextResponse.json(
        { error: 'You must be logged in to report content' },
        { status: 401 }
      );
    }

    const userId = parseInt(userData.userID);
    const { contentType, contentId, reason } = await req.json();

    // Validate required fields
    if (!contentType || !contentId || !reason) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create report based on content type - using manual SQL queries since the Prisma client
    // doesn't have the new models yet (they will be available after migration)
    if (contentType === 'model') {
      await prisma.$executeRaw`
        INSERT INTO "ModelReport" ("modelID", "userID", "reason", "status", "createdAt")
        VALUES (${contentId}, ${userId}, ${reason}, 'pending', NOW())
      `;
    } else if (contentType === 'creation') {
      await prisma.$executeRaw`
        INSERT INTO "CreationReport" ("creationID", "userID", "reason", "status", "createdAt")
        VALUES (${contentId}, ${userId}, ${reason}, 'pending', NOW())
      `;
    } else if (contentType === 'modelComment') {
      await prisma.$executeRaw`
        INSERT INTO "ModelCommentReport" ("modelCommentID", "userID", "reason", "status", "createdAt")
        VALUES (${contentId}, ${userId}, ${reason}, 'pending', NOW())
      `;
    } else if (contentType === 'creationComment') {
      await prisma.$executeRaw`
        INSERT INTO "CreationCommentReport" ("creationCommentID", "userID", "reason", "status", "createdAt")
        VALUES (${contentId}, ${userId}, ${reason}, 'pending', NOW())
      `;
    } else {
      return NextResponse.json(
        { error: 'Invalid content type' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error reporting content:', error);
    return NextResponse.json(
      { error: 'Failed to report content' },
      { status: 500 }
    );
  }
}