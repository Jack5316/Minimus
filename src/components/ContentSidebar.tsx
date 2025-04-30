import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Github, Download } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

import { useState, useEffect } from "react";

import { getDownloadLink } from "@/actions/blob/download/downloads/getDownloadLink";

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
  ramRequiredGB?: number;
  spaceRequiredMB?: number;
  operatingSystem?: string;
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
  ramRequiredGB,
  spaceRequiredMB,
  operatingSystem,
  repoLink, // Default value for testing
  downloadFilePath, // Default value for testing
  modelName,
  modelSlug,
  className,
}: ContentSidebarProps) {
  const isModel = modelType !== undefined;

  // Enhanced debug log
  console.log("ContentSidebar received:", {
    isModel,
    downloadFilePath,
    downloadPathType: typeof downloadFilePath,
    isEmptyString: downloadFilePath === "",
    isUndefined: downloadFilePath === undefined,
    modelType,
    modelName,
    modelSlug,
    hasDownloadPath: !!downloadFilePath && downloadFilePath.trim() !== ''
  });

  // Removed unused blobUrl state
  const [, setBlobUrl] = useState<string>("#");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [fileName, setFileName] = useState<string>("content-download");
  const [error, setError] = useState<string | null>(null);
  // Track whether a download is available
  const hasDownloadPath = !!downloadFilePath && downloadFilePath.trim() !== '';

  // Extract the filename and extension for download
  useEffect(() => {
    if (hasDownloadPath) {
      // Extract just the filename from the path
      const pathParts = downloadFilePath!.split('/');
      const fullFileName = pathParts[pathParts.length - 1];
      setFileName(fullFileName);
    }
  }, [downloadFilePath, hasDownloadPath]);

  // UseEffect to generate download URL based on the downloadFilePath
  useEffect(() => {
    // Reset error state on new attempt
    setError(null);

    // Only fetch if we have a downloadFilePath
    if (hasDownloadPath) {
      console.log("Attempting to generate download URL for:", downloadFilePath); // Debug log

      const fetchDownloadUrl = async () => {
        try {
          setIsLoading(true);
          const url = await getDownloadLink(downloadFilePath!, isModel);
          console.log("Successfully generated download URL:", url); // Debug log
          setBlobUrl(url);
        } catch (error) {
          console.error("Error generating download URL:", error);
          setError(`Unable to generate download link. Path: ${downloadFilePath}`);
          setBlobUrl("#"); // Reset to non-functional URL
        } finally {
          setIsLoading(false);
        }
      };

      fetchDownloadUrl();
    } else {
      // No download path, so don't attempt to generate a URL
      setBlobUrl("#");
    }
  }, [downloadFilePath, hasDownloadPath, isModel]);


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

              {ramRequiredGB && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">RAM Required (GB):</span>
                  <span className="font-medium">{ramRequiredGB}</span>
                </div>
              )}

              {spaceRequiredMB && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Disk Space Required (MB):</span>
                  <span className="font-medium">{spaceRequiredMB}</span>
                </div>
              )}

              {operatingSystem && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Operating System Compatibility:</span>
                  <span className="font-medium">{operatingSystem}</span>
                </div>
              )}
            </div>
          )}

          {/* Action buttons */}
          <Separator className="my-4" />
          <div className="space-y-3">
            {/* Only show download button if there's a path */}
            {hasDownloadPath && downloadFilePath !== "#" && (
              <>
                <Button asChild variant="default" className="w-full" disabled={isLoading || !!error}>
                  <a href={downloadFilePath} download={fileName}>
                    {isLoading ? (
                      <>Loading...</>
                    ) : error ? (
                      <>Download Unavailable</>
                    ) : (
                      <>
                        <Download className="mr-2 h-4 w-4" />
                        Download {isModel ? "Model" : "Creation"}
                      </>
                    )}
                  </a>
                </Button>

                {error && (
                  <p className="text-sm text-red-500">{error}</p>
                )}
              </>
            )}

            {/* Always show repository button if repoLink exists */}
            {repoLink && (
              <Button asChild variant="outline" className="w-full">
                <a href={repoLink} target="_blank" rel="noopener noreferrer">
                  <Github className="mr-2 h-4 w-4" />
                  View Repository
                </a>
              </Button>
            )}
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
