import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Github, Download } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

import { generateSASToken } from "@/actions/blob/generateSASToken";

import { useState, useEffect } from "react";
interface ContentSidebarProps {
  // Common props
  summary?: string;
  creatorName: string;
  timePosted: Date;
  license?: {
    name: string;
    url?: string | null;
  };
  tags?: { id: number; name: string }[];

  // Model-specific props
  modelType?: string;
  modelSize?: string;
  modelDifficulty?: string;
  hardwareReqs?: string;
  repoLink?: string;
  downloadFilePath?: string;

  // Creation-specific props
  modelName?: string;
  modelSlug?: string;

  className?: string;
}

export function ContentSidebar({
  summary,
  creatorName,
  timePosted,
  license,
  tags = [],
  modelType,
  modelSize,
  modelDifficulty,
  hardwareReqs,
  repoLink, // Default value for testing
  downloadFilePath, // Default value for testing
  modelName,
  modelSlug,
  className,
}: ContentSidebarProps) {
  const isModel = modelType !== undefined;


  const [blobUrl, setBlobUrl] = useState<string>("#");

  // UseEffect to generate SAS URL once on mount or when generateSASToken changes
  useEffect(() => {
    // For testing purposes, using a static SAS URL
    setBlobUrl("https://minimisblobstorage.blob.core.windows.net/model-download-files/03_code.zip.zip?sp=r&st=2025-04-21T14:36:50Z&se=2025-04-21T22:36:50Z&spr=https&sv=2024-11-04&sr=b&sig=9l6Cyd3%2FnmicG9BQZcFEEOfmO%2FQvBm0kxBBZD2qgbLg%3D");

    // Comment out the dynamic SAS token generation for now
    /*
    const fetchSasUrl = async () => {
      const url = await generateSASToken();
      setBlobUrl(url);  // Update the state with the SAS URL
    };

    fetchSasUrl();  // This will trigger once when the component mounts
    */
  }, []); // Removed the generateSASToken dependency since we're using static URL


  return (
    <div className={`sticky top-24 space-y-6 ${className || ""}`}>
      <div className="rounded-lg border bg-card p-4 shadow-sm">
        <h3 className="font-medium mb-3">
          About this {isModel ? "Model" : "Creation"}
        </h3>

        {summary && (
          <>
            <p className="text-sm text-muted-foreground mb-4">{summary}</p>
            <Separator className="my-4" />
          </>
        )}

        <div className="space-y-4">
          {/* Creator Information */}
          <div>
            <p className="text-sm text-muted-foreground mb-1">Created by</p>
            <a href="#" className="text-sm font-medium hover:underline">
              {creatorName}
            </a>
          </div>

          <div>
            <p className="text-sm text-muted-foreground mb-1">Posted</p>
            <p className="text-sm">
              {formatDistanceToNow(timePosted, { addSuffix: true })}
            </p>
          </div>

          {/* Creation-specific content */}
          {modelName && modelSlug && (
            <div>
              <p className="text-sm text-muted-foreground mb-1">Created with</p>
              <a
                href={`/models/${modelSlug}`}
                className="text-sm font-medium hover:underline"
              >
                {modelName}
              </a>
            </div>
          )}

          {/* License Information */}
          {license && (
            <div>
              <p className="text-sm text-muted-foreground mb-1">License</p>
              <a
                href={license.url || "#"}
                className="text-sm font-medium hover:underline"
              >
                {license.name}
              </a>
            </div>
          )}

          {/* Add separator before model-specific content */}
          {isModel && (
            <Separator className="my-4" />
          )}

          {/* Model-specific content */}
          {isModel && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Model Details</h4>

              {modelType && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Type:</span>
                  <span className="font-medium">{modelType}</span>
                </div>
              )}

              {modelSize && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Size:</span>
                  <span className="font-medium">{modelSize}</span>
                </div>
              )}

              {modelDifficulty && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Difficulty:</span>
                  <span className="font-medium">{modelDifficulty}</span>
                </div>
              )}

              {hardwareReqs && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Hardware:</span>
                  <span className="font-medium">{hardwareReqs}</span>
                </div>
              )}
            </div>
          )}

          {/* Action buttons - always shown for testing */}
          <Separator className="my-4" />
          <div className="space-y-3">
            <Button asChild variant="default" className="w-full">
              <a href={blobUrl} download="content-download.jpg">
                <Download className="mr-2 h-4 w-4" />
                Download {isModel ? "Model" : "Creation"}
              </a>
            </Button>

            <Button asChild variant="outline" className="w-full">
              <a href={repoLink} target="_blank" rel="noopener noreferrer">
                <Github className="mr-2 h-4 w-4" />
                View Repository
              </a>
            </Button>
          </div>

          {/* Tags section */}
          {tags.length > 0 && (
            <>
              <Separator className="my-4" />
              <div>
                <p className="text-sm text-muted-foreground mb-2">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Badge key={tag.id} variant="secondary">
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
