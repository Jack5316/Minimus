/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `ModelCreation` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `ModelCreation` table without a default value. This is not possible if the table is not empty.

*/
-- Step 1: Add the column as nullable first
ALTER TABLE "ModelCreation" ADD COLUMN "slug" VARCHAR(50);

-- Step 2: Update existing rows with a slug based on their title
UPDATE "ModelCreation"
SET "slug" = LOWER(REGEXP_REPLACE(title, '[^a-zA-Z0-9]+', '-', 'g'));

-- Step 3: Make the column required and unique
ALTER TABLE "ModelCreation" ALTER COLUMN "slug" SET NOT NULL;
ALTER TABLE "ModelCreation" ADD CONSTRAINT "ModelCreation_slug_key" UNIQUE ("slug");
