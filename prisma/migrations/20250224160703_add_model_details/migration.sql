/*
  Warnings:

  - You are about to drop the column `url` on the `Model` table. All the data in the column will be lost.
  - Added the required column `demoMediaUrl` to the `Model` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ethicalUse` to the `Model` table without a default value. This is not possible if the table is not empty.
  - Added the required column `exampleUsage` to the `Model` table without a default value. This is not possible if the table is not empty.
  - Added the required column `hardwareReqs` to the `Model` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tagline` to the `Model` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Model" DROP COLUMN "url",
ADD COLUMN     "additionalResources" TEXT[],
ADD COLUMN     "demoMediaUrl" VARCHAR(255) NOT NULL,
ADD COLUMN     "ethicalUse" VARCHAR(500) NOT NULL,
ADD COLUMN     "exampleUsage" VARCHAR(500) NOT NULL,
ADD COLUMN     "hardwareReqs" VARCHAR(255) NOT NULL,
ADD COLUMN     "instructions" TEXT[],
ADD COLUMN     "repoLink" VARCHAR(255),
ADD COLUMN     "tagline" VARCHAR(200) NOT NULL,
ADD COLUMN     "useCases" TEXT[];
