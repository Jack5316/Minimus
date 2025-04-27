import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';
import { getUserCookieData } from '@/actions/user/cookie/getUserCookieData';

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Get user data from session
    const userData = await getUserCookieData();
    
    if (!userData || !userData.userID) {
      return NextResponse.json(
        { error: 'You must be logged in to view your comments' },
        { status: 401 }
      );
    }

    const userId = parseInt(userData.userID);

    // Fetch model comments by the user
    const modelComments = await prisma.modelComment.findMany({
      where: {
        userID: userId,
      },
      include: {
        user: {
          select: {
            username: true,
            avatarEmoji: true,
            avatarColor: true,
          },
        },
        model: {
          select: {
            title: true,
            slug: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Fetch creation comments by the user
    const creationComments = await prisma.modelCreationComments.findMany({
      where: {
        userID: userId,
      },
      include: {
        user: {
          select: {
            username: true,
            avatarEmoji: true,
            avatarColor: true,
          },
        },
        creation: {
          select: {
            title: true,
            slug: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Format model comments
    const formattedModelComments = modelComments.map((comment) => ({
      id: comment.commentID,
      content: comment.commentContent,
      createdAt: comment.createdAt,
      type: 'model' as const,
      contentId: comment.modelID,
      contentTitle: comment.model.title,
      contentSlug: comment.model.slug,
      user: {
        username: comment.user.username,
        avatarEmoji: comment.user.avatarEmoji,
        avatarColor: comment.user.avatarColor,
      },
    }));

    // Format creation comments
    const formattedCreationComments = creationComments.map((comment) => ({
      id: comment.creationCommentID,
      content: comment.creationCommentContent,
      createdAt: comment.createdAt,
      type: 'creation' as const,
      contentId: comment.creationID,
      contentTitle: comment.creation.title,
      contentSlug: comment.creation.slug,
      user: {
        username: comment.user.username,
        avatarEmoji: comment.user.avatarEmoji,
        avatarColor: comment.user.avatarColor,
      },
    }));

    // Combine and sort by date
    const allComments = [...formattedModelComments, ...formattedCreationComments]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({ comments: allComments });
  } catch (error) {
    console.error('Error fetching user comments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user comments' },
      { status: 500 }
    );
  }
}