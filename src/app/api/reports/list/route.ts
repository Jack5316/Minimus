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
        { error: 'You must be logged in to view reports' },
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
        { error: 'You do not have permission to view reports' },
        { status: 403 }
      );
    }

    // Since the Prisma client doesn't have the new models yet (will be available after migration),
    // we'll use raw SQL queries to fetch the data

    // Fetch model reports
    const modelReportsData = await prisma.$queryRaw`
      SELECT 
        mr."modelReportID", 
        mr."modelID", 
        mr."reason", 
        mr."status", 
        mr."createdAt",
        mr."resolvedAt",
        m."title" as "modelTitle", 
        m."slug" as "modelSlug",
        u."username" as "reporterUsername",
        ru."username" as "resolverUsername"
      FROM "ModelReport" mr
      JOIN "Model" m ON mr."modelID" = m."modelID"
      JOIN "MinimisUser" u ON mr."userID" = u."userID"
      LEFT JOIN "MinimisUser" ru ON mr."resolvedByUserID" = ru."userID"
      ORDER BY 
        CASE WHEN mr."status" = 'pending' THEN 0 ELSE 1 END,
        mr."createdAt" DESC
    `;

    // Fetch creation reports
    const creationReportsData = await prisma.$queryRaw`
      SELECT 
        cr."creationReportID", 
        cr."creationID", 
        cr."reason", 
        cr."status", 
        cr."createdAt",
        cr."resolvedAt",
        mc."title" as "creationTitle", 
        mc."slug" as "creationSlug",
        u."username" as "reporterUsername",
        ru."username" as "resolverUsername"
      FROM "CreationReport" cr
      JOIN "ModelCreation" mc ON cr."creationID" = mc."creationID"
      JOIN "MinimisUser" u ON cr."userID" = u."userID"
      LEFT JOIN "MinimisUser" ru ON cr."resolvedByUserID" = ru."userID"
      ORDER BY 
        CASE WHEN cr."status" = 'pending' THEN 0 ELSE 1 END,
        cr."createdAt" DESC
    `;

    // Fetch model comment reports
    const modelCommentReportsData = await prisma.$queryRaw`
      SELECT 
        mcr."modelCommentReportID", 
        mcr."modelCommentID", 
        mcr."reason", 
        mcr."status", 
        mcr."createdAt",
        mcr."resolvedAt",
        mcom."commentContent" as "commentContent",
        m."title" as "modelTitle", 
        m."slug" as "modelSlug",
        u."username" as "reporterUsername",
        ru."username" as "resolverUsername"
      FROM "ModelCommentReport" mcr
      JOIN "ModelComment" mcom ON mcr."modelCommentID" = mcom."commentID"
      JOIN "Model" m ON mcom."modelID" = m."modelID"
      JOIN "MinimisUser" u ON mcr."userID" = u."userID"
      LEFT JOIN "MinimisUser" ru ON mcr."resolvedByUserID" = ru."userID"
      ORDER BY 
        CASE WHEN mcr."status" = 'pending' THEN 0 ELSE 1 END,
        mcr."createdAt" DESC
    `;

    // Fetch creation comment reports
    const creationCommentReportsData = await prisma.$queryRaw`
      SELECT 
        ccr."creationCommentReportID", 
        ccr."creationCommentID", 
        ccr."reason", 
        ccr."status", 
        ccr."createdAt",
        ccr."resolvedAt",
        ccom."creationCommentContent" as "commentContent",
        mc."title" as "creationTitle", 
        mc."slug" as "creationSlug",
        u."username" as "reporterUsername",
        ru."username" as "resolverUsername"
      FROM "CreationCommentReport" ccr
      JOIN "ModelCreationComments" ccom ON ccr."creationCommentID" = ccom."creationCommentID"
      JOIN "ModelCreation" mc ON ccom."creationID" = mc."creationID"
      JOIN "MinimisUser" u ON ccr."userID" = u."userID"
      LEFT JOIN "MinimisUser" ru ON ccr."resolvedByUserID" = ru."userID"
      ORDER BY 
        CASE WHEN ccr."status" = 'pending' THEN 0 ELSE 1 END,
        ccr."createdAt" DESC
    `;

    // Format reports with explicit types
    const formattedModelReports = (modelReportsData as Array<Record<string, unknown>>).map((report) => ({
      id: report.modelReportID,
      type: 'model',
      contentId: report.modelID,
      contentTitle: report.modelTitle,
      contentSlug: report.modelSlug,
      reason: report.reason,
      status: report.status,
      createdAt: report.createdAt,
      resolvedAt: report.resolvedAt,
      reportedBy: report.reporterUsername,
      resolvedBy: report.resolverUsername,
    }));

    const formattedCreationReports = (creationReportsData as Array<Record<string, unknown>>).map((report) => ({
      id: report.creationReportID,
      type: 'creation',
      contentId: report.creationID,
      contentTitle: report.creationTitle,
      contentSlug: report.creationSlug,
      reason: report.reason,
      status: report.status,
      createdAt: report.createdAt,
      resolvedAt: report.resolvedAt,
      reportedBy: report.reporterUsername,
      resolvedBy: report.resolverUsername,
    }));

    const formattedModelCommentReports = (modelCommentReportsData as Array<Record<string, unknown>>).map((report) => ({
      id: report.modelCommentReportID,
      type: 'modelComment',
      contentId: report.modelCommentID,
      commentContent: report.commentContent,
      contentTitle: report.modelTitle,
      contentSlug: report.modelSlug,
      reason: report.reason,
      status: report.status,
      createdAt: report.createdAt,
      resolvedAt: report.resolvedAt,
      reportedBy: report.reporterUsername,
      resolvedBy: report.resolverUsername,
    }));

    const formattedCreationCommentReports = (creationCommentReportsData as Array<Record<string, unknown>>).map((report) => ({
      id: report.creationCommentReportID, 
      type: 'creationComment',
      contentId: report.creationCommentID,
      commentContent: report.commentContent,
      contentTitle: report.creationTitle,
      contentSlug: report.creationSlug,
      reason: report.reason,
      status: report.status,
      createdAt: report.createdAt,
      resolvedAt: report.resolvedAt,
      reportedBy: report.reporterUsername,
      resolvedBy: report.resolverUsername,
    }));

    // Combine all reports
    const allReports = [
      ...formattedModelReports,
      ...formattedCreationReports,
      ...formattedModelCommentReports,
      ...formattedCreationCommentReports,
    ].sort((a, b) => {
      // Safely convert to Date with type checking
      const dateA = a.createdAt instanceof Date ? a.createdAt : new Date(String(a.createdAt));
      const dateB = b.createdAt instanceof Date ? b.createdAt : new Date(String(b.createdAt));
      return dateB.getTime() - dateA.getTime();
    });

    return NextResponse.json({ reports: allReports });
  } catch (error) {
    console.error('Error fetching reports:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reports' },
      { status: 500 }
    );
  }
}