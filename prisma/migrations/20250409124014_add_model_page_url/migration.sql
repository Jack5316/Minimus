-- AlterTable
ALTER TABLE "MinimisUser" ADD COLUMN     "isAdmin" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Model" ADD COLUMN     "modelPageUrl" VARCHAR(255);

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

-- AddForeignKey
ALTER TABLE "ModeratorApplication" ADD CONSTRAINT "ModeratorApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "MinimisUser"("userID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModeratorApplication" ADD CONSTRAINT "ModeratorApplication_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "MinimisUser"("userID") ON DELETE SET NULL ON UPDATE CASCADE;
