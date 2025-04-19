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
        { error: 'You must be logged in to resolve reports' },
        { status: 401 }
      );
    }

    const userId = parseInt(userData.userID);

    // Check if user is admin or moderator
    const user = await prisma.minimisUser.findUnique({
      where: {
        userID: userId,
      },
      select: {
        userRole: true,
        isModerator: true,
        isAdmin: true,
      },
    });

    if (!user || (!user.isAdmin && !user.isModerator)) {
      return NextResponse.json(
        { error: 'You do not have permission to resolve reports' },
        { status: 403 }
      );
    }

    const { reportType, reportId, action } = await req.json();

    // Validate required fields
    if (!reportType || !reportId || !action) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (action === 'resolve') {
      // Just mark the report as resolved using raw SQL (since Prisma client doesn't have the models yet)
      if (reportType === 'model') {
        await prisma.$executeRaw`
          UPDATE "ModelReport" SET "status" = 'resolved' 
          WHERE "modelReportID" = ${reportId}
        `;
      } else if (reportType === 'creation') {
        await prisma.$executeRaw`
          UPDATE "CreationReport" SET "status" = 'resolved' 
          WHERE "creationReportID" = ${reportId}
        `;
      } else if (reportType === 'modelComment') {
        await prisma.$executeRaw`
          UPDATE "ModelCommentReport" SET "status" = 'resolved' 
          WHERE "modelCommentReportID" = ${reportId}
        `;
      } else if (reportType === 'creationComment') {
        await prisma.$executeRaw`
          UPDATE "CreationCommentReport" SET "status" = 'resolved' 
          WHERE "creationCommentReportID" = ${reportId}
        `;
      }
    } else if (action === 'delete') {
      // Mark report as resolved and delete the reported content
      if (reportType === 'model') {
        // Get the modelID from the report
        const reportData = await prisma.$queryRaw<{ modelID: number }[]>`
          SELECT "modelID" FROM "ModelReport" WHERE "modelReportID" = ${reportId}
        `;
        
        if (reportData.length > 0) {
          const modelId = reportData[0].modelID;
          
          // Delete the model
          await prisma.model.delete({
            where: { modelID: modelId },
          });
          
          // Mark all reports for this model as resolved
          await prisma.$executeRaw`
            UPDATE "ModelReport" SET "status" = 'resolved' 
            WHERE "modelID" = ${modelId}
          `;
        }
      } else if (reportType === 'creation') {
        // Get the creationID from the report
        const reportData = await prisma.$queryRaw<{ creationID: number }[]>`
          SELECT "creationID" FROM "CreationReport" WHERE "creationReportID" = ${reportId}
        `;
        
        if (reportData.length > 0) {
          const creationId = reportData[0].creationID;
          
          // Delete the creation
          await prisma.modelCreation.delete({
            where: { creationID: creationId },
          });
          
          // Mark all reports for this creation as resolved
          await prisma.$executeRaw`
            UPDATE "CreationReport" SET "status" = 'resolved' 
            WHERE "creationID" = ${creationId}
          `;
        }
      } else if (reportType === 'modelComment') {
        // Get the modelCommentID from the report
        const reportData = await prisma.$queryRaw<{ modelCommentID: number }[]>`
          SELECT "modelCommentID" FROM "ModelCommentReport" WHERE "modelCommentReportID" = ${reportId}
        `;
        
        if (reportData.length > 0) {
          const commentId = reportData[0].modelCommentID;
          
          // Delete the comment
          await prisma.modelComment.delete({
            where: { commentID: commentId },
          });
          
          // Mark all reports for this comment as resolved
          await prisma.$executeRaw`
            UPDATE "ModelCommentReport" SET "status" = 'resolved' 
            WHERE "modelCommentID" = ${commentId}
          `;
        }
      } else if (reportType === 'creationComment') {
        // Get the creationCommentID from the report
        const reportData = await prisma.$queryRaw<{ creationCommentID: number }[]>`
          SELECT "creationCommentID" FROM "CreationCommentReport" WHERE "creationCommentReportID" = ${reportId}
        `;
        
        if (reportData.length > 0) {
          const commentId = reportData[0].creationCommentID;
          
          // Delete the comment
          await prisma.modelCreationComments.delete({
            where: { creationCommentID: commentId },
          });
          
          // Mark all reports for this comment as resolved
          await prisma.$executeRaw`
            UPDATE "CreationCommentReport" SET "status" = 'resolved' 
            WHERE "creationCommentID" = ${commentId}
          `;
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error resolving report:', error);
    return NextResponse.json(
      { error: 'Failed to resolve report' },
      { status: 500 }
    );
  }
}