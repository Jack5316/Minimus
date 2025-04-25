-- CreateEnum
CREATE TYPE "RoleType" AS ENUM ('student', 'teacher', 'universityPartner');

-- CreateEnum
CREATE TYPE "DifficultyType" AS ENUM ('easy', 'medium', 'hard');

-- CreateEnum
CREATE TYPE "InteractionType" AS ENUM ('text', 'image', 'audio');

-- CreateEnum
CREATE TYPE "SizeType" AS ENUM ('small', 'medium', 'large');

-- CreateTable
CREATE TABLE "MinimisUser" (
    "userID" SERIAL NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "userRole" "RoleType" NOT NULL,
    "isBanned" BOOLEAN NOT NULL,
    "isModerator" BOOLEAN NOT NULL,
    "isAdmin" BOOLEAN NOT NULL DEFAULT false,
    "avatarColor" VARCHAR(10),
    "avatarEmoji" VARCHAR(10),
    "avatarType" VARCHAR(20),
    "avatarValue" VARCHAR(255),

    CONSTRAINT "MinimisUser_pkey" PRIMARY KEY ("userID")
);

-- CreateTable
CREATE TABLE "Model" (
    "modelID" SERIAL NOT NULL,
    "title" VARCHAR(50) NOT NULL,
    "slug" VARCHAR(50) NOT NULL,
    "repoLink" VARCHAR(255),
    "tagline" VARCHAR(200) NOT NULL,
    "hardwareReqs" VARCHAR(255) NOT NULL,
    "instructions" TEXT[],
    "exampleUsage" VARCHAR(500) NOT NULL,
    "ethicalUse" VARCHAR(500) NOT NULL,
    "additionalResources" TEXT[],
    "demoMediaUrl" VARCHAR(255) NOT NULL,
    "useCases" TEXT[],
    "downloadFilePath" VARCHAR(255) NOT NULL,
    "videoFilePath" VARCHAR(255) NOT NULL,
    "modelType" "InteractionType" NOT NULL,
    "modelSize" "SizeType" NOT NULL,
    "modelDifficulty" "DifficultyType" NOT NULL,
    "summary" VARCHAR(400) NOT NULL,
    "imageUrl" VARCHAR(255) NOT NULL,
    "fullDescription" VARCHAR(1000) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userID" INTEGER,
    "numberOfUpvote" INTEGER NOT NULL DEFAULT 0,
    "numberOfDownvote" INTEGER NOT NULL DEFAULT 0,
    "views" INTEGER NOT NULL DEFAULT 0,
    "licenseId" INTEGER,

    CONSTRAINT "Model_pkey" PRIMARY KEY ("modelID")
);

-- CreateTable
CREATE TABLE "ModelComment" (
    "commentID" SERIAL NOT NULL,
    "commentContent" VARCHAR(750) NOT NULL,
    "modelID" INTEGER NOT NULL,
    "userID" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ModelComment_pkey" PRIMARY KEY ("commentID")
);

-- CreateTable
CREATE TABLE "CreationFile" (
    "id" SERIAL NOT NULL,
    "creationId" INTEGER NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "fileType" TEXT NOT NULL,
    "isThumbnail" BOOLEAN NOT NULL DEFAULT false,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CreationFile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CreationTag" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "CreationTag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "License" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "url" TEXT,

    CONSTRAINT "License_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ModelCreation" (
    "creationID" SERIAL NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "slug" VARCHAR(50) NOT NULL,
    "description" TEXT NOT NULL,
    "summary" VARCHAR(400) NOT NULL,
    "numberOfUpvote" INTEGER NOT NULL DEFAULT 0,
    "numberOfDownvote" INTEGER NOT NULL DEFAULT 0,
    "downloads" INTEGER NOT NULL DEFAULT 0,
    "views" INTEGER NOT NULL DEFAULT 0,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "modelID" INTEGER NOT NULL,
    "userID" INTEGER NOT NULL,
    "timePosted" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "promptsUsed" VARCHAR(255) NOT NULL,
    "imageUrl" VARCHAR(255) NOT NULL,
    "downloadFilePath" VARCHAR(255) NOT NULL,
    "licenseId" INTEGER NOT NULL,

    CONSTRAINT "ModelCreation_pkey" PRIMARY KEY ("creationID")
);

-- CreateTable
CREATE TABLE "ModelUpvote" (
    "modelID" INTEGER NOT NULL,
    "userID" INTEGER NOT NULL,
    "isLiked" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ModelUpvote_pkey" PRIMARY KEY ("userID","modelID")
);

-- CreateTable
CREATE TABLE "ModelDownvote" (
    "modelID" INTEGER NOT NULL,
    "userID" INTEGER NOT NULL,
    "isDisliked" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ModelDownvote_pkey" PRIMARY KEY ("userID","modelID")
);

-- CreateTable
CREATE TABLE "ModelCreationUpvote" (
    "creationID" INTEGER NOT NULL,
    "userID" INTEGER NOT NULL,
    "isLiked" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ModelCreationUpvote_pkey" PRIMARY KEY ("userID","creationID")
);

-- CreateTable
CREATE TABLE "ModelCreationDownvote" (
    "creationID" INTEGER NOT NULL,
    "userID" INTEGER NOT NULL,
    "isDisliked" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ModelCreationDownvote_pkey" PRIMARY KEY ("userID","creationID")
);

-- CreateTable
CREATE TABLE "ModelCreationComments" (
    "creationCommentID" SERIAL NOT NULL,
    "creationCommentContent" VARCHAR(750) NOT NULL,
    "creationID" INTEGER NOT NULL,
    "userID" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ModelCreationComments_pkey" PRIMARY KEY ("creationCommentID")
);

-- CreateTable
CREATE TABLE "MagicLink" (
    "id" SERIAL NOT NULL,
    "token" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "used" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MagicLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ModelTag" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "ModelTag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ModeratorApplication" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "reviewedAt" TIMESTAMP(3),
    "reviewedById" INTEGER,
    "agreedToTerms1" BOOLEAN NOT NULL DEFAULT false,
    "agreedToTerms2" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ModeratorApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContactForm" (
    "id" SERIAL NOT NULL,
    "firstName" VARCHAR(30) NOT NULL,
    "lastName" VARCHAR(30) NOT NULL,
    "email" VARCHAR(50) NOT NULL,
    "contactNumber" VARCHAR(20) NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactForm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ModelReport" (
    "modelReportID" SERIAL NOT NULL,
    "modelID" INTEGER NOT NULL,
    "userID" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    "resolvedByUserID" INTEGER,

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
    "resolvedAt" TIMESTAMP(3),
    "resolvedByUserID" INTEGER,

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
    "resolvedAt" TIMESTAMP(3),
    "resolvedByUserID" INTEGER,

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
    "resolvedAt" TIMESTAMP(3),
    "resolvedByUserID" INTEGER,

    CONSTRAINT "CreationCommentReport_pkey" PRIMARY KEY ("creationCommentReportID")
);

-- CreateTable
CREATE TABLE "_ModelToTag" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_ModelToTag_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_CreationToTag" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_CreationToTag_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "MinimisUser_email_key" ON "MinimisUser"("email");

-- CreateIndex
CREATE UNIQUE INDEX "MinimisUser_username_key" ON "MinimisUser"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Model_slug_key" ON "Model"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "CreationTag_name_key" ON "CreationTag"("name");

-- CreateIndex
CREATE UNIQUE INDEX "License_name_key" ON "License"("name");

-- CreateIndex
CREATE UNIQUE INDEX "ModelCreation_slug_key" ON "ModelCreation"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "MagicLink_token_key" ON "MagicLink"("token");

-- CreateIndex
CREATE UNIQUE INDEX "ModelTag_name_key" ON "ModelTag"("name");

-- CreateIndex
CREATE INDEX "_ModelToTag_B_index" ON "_ModelToTag"("B");

-- CreateIndex
CREATE INDEX "_CreationToTag_B_index" ON "_CreationToTag"("B");

-- AddForeignKey
ALTER TABLE "Model" ADD CONSTRAINT "Model_licenseId_fkey" FOREIGN KEY ("licenseId") REFERENCES "License"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Model" ADD CONSTRAINT "Model_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelComment" ADD CONSTRAINT "ModelComment_modelID_fkey" FOREIGN KEY ("modelID") REFERENCES "Model"("modelID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelComment" ADD CONSTRAINT "ModelComment_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreationFile" ADD CONSTRAINT "CreationFile_creationId_fkey" FOREIGN KEY ("creationId") REFERENCES "ModelCreation"("creationID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCreation" ADD CONSTRAINT "ModelCreation_licenseId_fkey" FOREIGN KEY ("licenseId") REFERENCES "License"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCreation" ADD CONSTRAINT "ModelCreation_modelID_fkey" FOREIGN KEY ("modelID") REFERENCES "Model"("modelID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCreation" ADD CONSTRAINT "ModelCreation_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelUpvote" ADD CONSTRAINT "ModelUpvote_modelID_fkey" FOREIGN KEY ("modelID") REFERENCES "Model"("modelID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelUpvote" ADD CONSTRAINT "ModelUpvote_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelDownvote" ADD CONSTRAINT "ModelDownvote_modelID_fkey" FOREIGN KEY ("modelID") REFERENCES "Model"("modelID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelDownvote" ADD CONSTRAINT "ModelDownvote_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCreationUpvote" ADD CONSTRAINT "ModelCreationUpvote_creationID_fkey" FOREIGN KEY ("creationID") REFERENCES "ModelCreation"("creationID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCreationUpvote" ADD CONSTRAINT "ModelCreationUpvote_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCreationDownvote" ADD CONSTRAINT "ModelCreationDownvote_creationID_fkey" FOREIGN KEY ("creationID") REFERENCES "ModelCreation"("creationID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCreationDownvote" ADD CONSTRAINT "ModelCreationDownvote_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCreationComments" ADD CONSTRAINT "ModelCreationComments_creationID_fkey" FOREIGN KEY ("creationID") REFERENCES "ModelCreation"("creationID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCreationComments" ADD CONSTRAINT "ModelCreationComments_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModeratorApplication" ADD CONSTRAINT "ModeratorApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModeratorApplication" ADD CONSTRAINT "ModeratorApplication_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "MinimisUser"("userID") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelReport" ADD CONSTRAINT "ModelReport_modelID_fkey" FOREIGN KEY ("modelID") REFERENCES "Model"("modelID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelReport" ADD CONSTRAINT "ModelReport_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelReport" ADD CONSTRAINT "ModelReport_resolvedByUserID_fkey" FOREIGN KEY ("resolvedByUserID") REFERENCES "MinimisUser"("userID") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreationReport" ADD CONSTRAINT "CreationReport_creationID_fkey" FOREIGN KEY ("creationID") REFERENCES "ModelCreation"("creationID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreationReport" ADD CONSTRAINT "CreationReport_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreationReport" ADD CONSTRAINT "CreationReport_resolvedByUserID_fkey" FOREIGN KEY ("resolvedByUserID") REFERENCES "MinimisUser"("userID") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCommentReport" ADD CONSTRAINT "ModelCommentReport_modelCommentID_fkey" FOREIGN KEY ("modelCommentID") REFERENCES "ModelComment"("commentID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCommentReport" ADD CONSTRAINT "ModelCommentReport_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCommentReport" ADD CONSTRAINT "ModelCommentReport_resolvedByUserID_fkey" FOREIGN KEY ("resolvedByUserID") REFERENCES "MinimisUser"("userID") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreationCommentReport" ADD CONSTRAINT "CreationCommentReport_creationCommentID_fkey" FOREIGN KEY ("creationCommentID") REFERENCES "ModelCreationComments"("creationCommentID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreationCommentReport" ADD CONSTRAINT "CreationCommentReport_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreationCommentReport" ADD CONSTRAINT "CreationCommentReport_resolvedByUserID_fkey" FOREIGN KEY ("resolvedByUserID") REFERENCES "MinimisUser"("userID") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ModelToTag" ADD CONSTRAINT "_ModelToTag_A_fkey" FOREIGN KEY ("A") REFERENCES "Model"("modelID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ModelToTag" ADD CONSTRAINT "_ModelToTag_B_fkey" FOREIGN KEY ("B") REFERENCES "ModelTag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CreationToTag" ADD CONSTRAINT "_CreationToTag_A_fkey" FOREIGN KEY ("A") REFERENCES "CreationTag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CreationToTag" ADD CONSTRAINT "_CreationToTag_B_fkey" FOREIGN KEY ("B") REFERENCES "ModelCreation"("creationID") ON DELETE CASCADE ON UPDATE CASCADE;
