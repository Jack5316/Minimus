/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `Model` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `Model` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Model" ADD COLUMN     "slug" VARCHAR(50) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Model_slug_key" ON "Model"("slug");
