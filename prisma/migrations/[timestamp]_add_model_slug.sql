-- First add the column (allowing nulls)
ALTER TABLE "Model" ADD COLUMN "slug" VARCHAR(50);

-- Fill in the values (using a simpler, guaranteed-to-work conversion)
UPDATE "Model" SET slug = LOWER(title);

-- Only after we're sure data is filled, make it required
ALTER TABLE "Model" ALTER COLUMN "slug" SET NOT NULL;
ALTER TABLE "Model" ADD CONSTRAINT "Model_slug_key" UNIQUE ("slug");
