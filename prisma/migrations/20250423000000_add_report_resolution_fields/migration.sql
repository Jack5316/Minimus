-- Add resolvedByUserID and resolvedAt fields to ModelReport
ALTER TABLE "ModelReport" ADD COLUMN "resolvedByUserID" INTEGER;
ALTER TABLE "ModelReport" ADD COLUMN "resolvedAt" TIMESTAMP(3);
ALTER TABLE "ModelReport" ADD CONSTRAINT "ModelReport_resolvedByUserID_fkey" FOREIGN KEY ("resolvedByUserID") REFERENCES "MinimisUser"("userID") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add resolvedByUserID and resolvedAt fields to CreationReport
ALTER TABLE "CreationReport" ADD COLUMN "resolvedByUserID" INTEGER;
ALTER TABLE "CreationReport" ADD COLUMN "resolvedAt" TIMESTAMP(3);
ALTER TABLE "CreationReport" ADD CONSTRAINT "CreationReport_resolvedByUserID_fkey" FOREIGN KEY ("resolvedByUserID") REFERENCES "MinimisUser"("userID") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add resolvedByUserID and resolvedAt fields to ModelCommentReport
ALTER TABLE "ModelCommentReport" ADD COLUMN "resolvedByUserID" INTEGER;
ALTER TABLE "ModelCommentReport" ADD COLUMN "resolvedAt" TIMESTAMP(3);
ALTER TABLE "ModelCommentReport" ADD CONSTRAINT "ModelCommentReport_resolvedByUserID_fkey" FOREIGN KEY ("resolvedByUserID") REFERENCES "MinimisUser"("userID") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add resolvedByUserID and resolvedAt fields to CreationCommentReport
ALTER TABLE "CreationCommentReport" ADD COLUMN "resolvedByUserID" INTEGER;
ALTER TABLE "CreationCommentReport" ADD COLUMN "resolvedAt" TIMESTAMP(3);
ALTER TABLE "CreationCommentReport" ADD CONSTRAINT "CreationCommentReport_resolvedByUserID_fkey" FOREIGN KEY ("resolvedByUserID") REFERENCES "MinimisUser"("userID") ON DELETE SET NULL ON UPDATE CASCADE;