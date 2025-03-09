/*
  Warnings:

  - Added the required column `licenseId` to the `ModelCreation` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ModelCreation" ADD COLUMN     "downloads" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "featured" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "licenseId" INTEGER NOT NULL,
ADD COLUMN     "views" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "description" SET DATA TYPE TEXT,
ALTER COLUMN "numberOfUpvote" SET DEFAULT 0,
ALTER COLUMN "numberOfDownvote" SET DEFAULT 0;

-- CreateTable
CREATE TABLE "CreationFile" (
    "id" SERIAL NOT NULL,
    "creationId" INTEGER NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "fileType" TEXT NOT NULL,
    "isThumbail" BOOLEAN NOT NULL DEFAULT false,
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
CREATE TABLE "_CreationToTag" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_CreationToTag_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "CreationTag_name_key" ON "CreationTag"("name");

-- CreateIndex
CREATE UNIQUE INDEX "License_name_key" ON "License"("name");

-- CreateIndex
CREATE INDEX "_CreationToTag_B_index" ON "_CreationToTag"("B");

-- AddForeignKey
ALTER TABLE "CreationFile" ADD CONSTRAINT "CreationFile_creationId_fkey" FOREIGN KEY ("creationId") REFERENCES "ModelCreation"("creationID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCreation" ADD CONSTRAINT "ModelCreation_licenseId_fkey" FOREIGN KEY ("licenseId") REFERENCES "License"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CreationToTag" ADD CONSTRAINT "_CreationToTag_A_fkey" FOREIGN KEY ("A") REFERENCES "CreationTag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CreationToTag" ADD CONSTRAINT "_CreationToTag_B_fkey" FOREIGN KEY ("B") REFERENCES "ModelCreation"("creationID") ON DELETE CASCADE ON UPDATE CASCADE;
