-- First add the column as nullable
ALTER TABLE "Model" ADD COLUMN "slug" VARCHAR(50);

-- Update existing records with slugs based on their titles
UPDATE "Model"
SET "slug" = LOWER(REGEXP_REPLACE(title, '[^a-zA-Z0-9]+', '-', 'g'));

-- Make the column required and unique
ALTER TABLE "Model" ALTER COLUMN "slug" SET NOT NULL;
ALTER TABLE "Model" ADD CONSTRAINT "Model_slug_key" UNIQUE ("slug");
