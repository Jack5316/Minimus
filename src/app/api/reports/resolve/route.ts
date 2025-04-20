import { PrismaClient } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { getUserCookieData } from '@/actions/user/cookie/getUserCookieData';

const prisma = new PrismaClient();

// Helper function to create consistent JSON responses
function createJsonResponse(data: Record<string, unknown>, status: number = 200) {
  return new NextResponse(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json'
    }
  });
}

export async function POST(req: NextRequest) {
  try {
    console.log("Report resolve API called");
    
    // Get user data from session
    const userData = await getUserCookieData();
    console.log("User data:", userData);
    
    if (!userData || !userData.userID) {
      console.log("Authentication failed: No user ID");
      return createJsonResponse(
        { error: 'You must be logged in to resolve reports' },
        401
      );
    }

    const userId = parseInt(userData.userID);
    console.log("User ID:", userId);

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
    console.log("User roles:", user);

    if (!user || (!user.isAdmin && !user.isModerator)) {
      console.log("Authorization failed: Not admin or moderator");
      return createJsonResponse(
        { error: 'You do not have permission to resolve reports' },
        403
      );
    }

    // Get request body - with error handling
    let body;
    try {
      const bodyText = await req.text();
      console.log("Raw request body:", bodyText);
      
      if (!bodyText) {
        console.log("Empty request body");
        return createJsonResponse(
          { error: 'Empty request body' },
          400
        );
      }
      
      body = JSON.parse(bodyText);
      console.log("Parsed request body:", body);
    } catch (parseError) {
      console.error("Failed to parse request body:", parseError);
      return createJsonResponse(
        { error: 'Invalid JSON in request body' },
        400
      );
    }
    
    const reportType = body.reportType;
    const reportId = body.reportId;
    const action = body.action;
    
    console.log("Extracted parameters:", { reportType, reportId, action });

    // Validate required fields
    if (!reportType || !reportId || !action) {
      console.log("Missing required fields");
      return createJsonResponse(
        { error: 'Missing required fields', received: { reportType, reportId, action } },
        400
      );
    }

    if (action === 'resolve' || action === 'dismiss') {
      // Mark the report as resolved or dismissed based on action
      const status = action === 'resolve' ? 'resolved' : 'dismissed';
      const resolvedAt = new Date();
      
      if (reportType === 'model') {
        await prisma.$executeRaw`
          UPDATE "ModelReport" 
          SET "status" = ${status}, "resolvedAt" = ${resolvedAt}, "resolvedByUserID" = ${userId}
          WHERE "modelReportID" = ${reportId}
        `;
      } else if (reportType === 'creation') {
        await prisma.$executeRaw`
          UPDATE "CreationReport" 
          SET "status" = ${status}, "resolvedAt" = ${resolvedAt}, "resolvedByUserID" = ${userId}
          WHERE "creationReportID" = ${reportId}
        `;
      } else if (reportType === 'modelComment') {
        await prisma.$executeRaw`
          UPDATE "ModelCommentReport" 
          SET "status" = ${status}, "resolvedAt" = ${resolvedAt}, "resolvedByUserID" = ${userId}
          WHERE "modelCommentReportID" = ${reportId}
        `;
      } else if (reportType === 'creationComment') {
        await prisma.$executeRaw`
          UPDATE "CreationCommentReport" 
          SET "status" = ${status}, "resolvedAt" = ${resolvedAt}, "resolvedByUserID" = ${userId}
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

    // Simplify the response to avoid any potential issues
    const responseMessage = `Report ${
      action === 'resolve' ? 'resolved' : 
      action === 'dismiss' ? 'dismissed' : 
      action === 'delete' ? 'processed and content deleted' : 
      'processed'
    } successfully`;
    
    console.log("Sending success response:", responseMessage);
    
    return createJsonResponse({
      success: true,
      message: responseMessage
    });
  } catch (error) {
    console.error('Error resolving report:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error details:', errorMessage);
    
    // Use helper function for consistent response
    return createJsonResponse({
      error: 'Failed to resolve report', 
      details: errorMessage
    }, 500);
  }
}