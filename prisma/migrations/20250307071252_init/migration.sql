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
    "imageUrl" VARCHAR(100) NOT NULL,
    "fullDescription" VARCHAR(1000) NOT NULL,

    CONSTRAINT "Model_pkey" PRIMARY KEY ("modelID")
);

-- CreateTable
CREATE TABLE "ModelComment" (
    "commentID" SERIAL NOT NULL,
    "commentContent" VARCHAR(750) NOT NULL,
    "modelID" INTEGER NOT NULL,
    "userID" INTEGER NOT NULL,

    CONSTRAINT "ModelComment_pkey" PRIMARY KEY ("commentID")
);

-- CreateTable
CREATE TABLE "ModelCreation" (
    "creationID" SERIAL NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" VARCHAR(1000) NOT NULL,
    "summary" VARCHAR(400) NOT NULL,
    "numberOfUpvote" INTEGER NOT NULL,
    "numberOfDownvote" INTEGER NOT NULL,
    "modelID" INTEGER NOT NULL,
    "userID" INTEGER NOT NULL,
    "timePosted" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "promptsUsed" VARCHAR(255) NOT NULL,
    "url" VARCHAR(100) NOT NULL,
    "imageUrl" VARCHAR(100) NOT NULL,

    CONSTRAINT "ModelCreation_pkey" PRIMARY KEY ("creationID")
);

-- CreateTable
CREATE TABLE "ModelCreationComments" (
    "creationCommentID" SERIAL NOT NULL,
    "creationCommentContent" VARCHAR(750) NOT NULL,
    "creationID" INTEGER NOT NULL,
    "userID" INTEGER NOT NULL,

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

-- CreateIndex
CREATE UNIQUE INDEX "MinimisUser_email_key" ON "MinimisUser"("email");

-- CreateIndex
CREATE UNIQUE INDEX "MinimisUser_username_key" ON "MinimisUser"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Model_slug_key" ON "Model"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "MagicLink_token_key" ON "MagicLink"("token");

-- AddForeignKey
ALTER TABLE "ModelComment" ADD CONSTRAINT "ModelComment_modelID_fkey" FOREIGN KEY ("modelID") REFERENCES "Model"("modelID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelComment" ADD CONSTRAINT "ModelComment_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCreation" ADD CONSTRAINT "ModelCreation_modelID_fkey" FOREIGN KEY ("modelID") REFERENCES "Model"("modelID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCreation" ADD CONSTRAINT "ModelCreation_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCreationComments" ADD CONSTRAINT "ModelCreationComments_creationID_fkey" FOREIGN KEY ("creationID") REFERENCES "ModelCreation"("creationID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCreationComments" ADD CONSTRAINT "ModelCreationComments_userID_fkey" FOREIGN KEY ("userID") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;
