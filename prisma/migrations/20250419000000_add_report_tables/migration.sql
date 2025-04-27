-- CreateTable
CREATE TABLE "ModelReport" (
    "modelReportID" SERIAL NOT NULL,
    "modelID" INTEGER NOT NULL,
    "userID" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ModelReport_pkey" PRIMARY KEY ("modelReportID")
);

-- CreateTable
CREATE TABLE "CreationReport" (
    "creationReportID" SERIAL NOT NULL,
    "creationID" INTEGER NOT NULL,
    "userID" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CreationReport_pkey" PRIMARY KEY ("creationReportID")
);

-- CreateTable
CREATE TABLE "ModelCommentReport" (
    "modelCommentReportID" SERIAL NOT NULL,
    "modelCommentID" INTEGER NOT NULL,
    "userID" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ModelCommentReport_pkey" PRIMARY KEY ("modelCommentReportID")
);

-- CreateTable
CREATE TABLE "CreationCommentReport" (
    "creationCommentReportID" SERIAL NOT NULL,
    "creationCommentID" INTEGER NOT NULL,
    "userID" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CreationCommentReport_pkey" PRIMARY KEY ("creationCommentReportID")
);

-- AddForeignKey
ALTER TABLE "ModelReport" ADD CONSTRAINT "ModelReport_modelID_fkey" FOREIGN KEY ("modelID") REFERENCES "Model"("modelID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelReport" ADD CONSTRAINT "ModelReport_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreationReport" ADD CONSTRAINT "CreationReport_creationID_fkey" FOREIGN KEY ("creationID") REFERENCES "ModelCreation"("creationID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreationReport" ADD CONSTRAINT "CreationReport_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCommentReport" ADD CONSTRAINT "ModelCommentReport_modelCommentID_fkey" FOREIGN KEY ("modelCommentID") REFERENCES "ModelComment"("commentID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCommentReport" ADD CONSTRAINT "ModelCommentReport_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreationCommentReport" ADD CONSTRAINT "CreationCommentReport_creationCommentID_fkey" FOREIGN KEY ("creationCommentID") REFERENCES "ModelCreationComments"("creationCommentID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreationCommentReport" ADD CONSTRAINT "CreationCommentReport_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;