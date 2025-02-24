-- Step 1: Add new columns as nullable
ALTER TABLE "Model" ADD COLUMN "repoLink" VARCHAR(255);
ALTER TABLE "Model" ADD COLUMN "tagline" VARCHAR(200);
ALTER TABLE "Model" ADD COLUMN "hardwareReqs" VARCHAR(255);
ALTER TABLE "Model" ADD COLUMN "instructions" TEXT[] DEFAULT '{}';
ALTER TABLE "Model" ADD COLUMN "exampleUsage" VARCHAR(500);
ALTER TABLE "Model" ADD COLUMN "ethicalUse" VARCHAR(500);
ALTER TABLE "Model" ADD COLUMN "additionalResources" TEXT[] DEFAULT '{}';
ALTER TABLE "Model" ADD COLUMN "demoMediaUrl" VARCHAR(255);
ALTER TABLE "Model" ADD COLUMN "useCases" TEXT[] DEFAULT '{}';

-- Step 2: Fill with default values
UPDATE "Model" SET
  tagline = title,
  hardwareReqs = '4GB RAM | Windows/macOS/Linux',
  exampleUsage = 'Example usage coming soon',
  ethicalUse = 'Use responsibly',
  demoMediaUrl = imageUrl;

-- Step 3: Make columns required
ALTER TABLE "Model" ALTER COLUMN "tagline" SET NOT NULL;
ALTER TABLE "Model" ALTER COLUMN "hardwareReqs" SET NOT NULL;
ALTER TABLE "Model" ALTER COLUMN "exampleUsage" SET NOT NULL;
ALTER TABLE "Model" ALTER COLUMN "ethicalUse" SET NOT NULL;
ALTER TABLE "Model" ALTER COLUMN "demoMediaUrl" SET NOT NULL;

-- Step 4: Drop the url column as it's being replaced by slug
ALTER TABLE "Model" DROP COLUMN "url";
