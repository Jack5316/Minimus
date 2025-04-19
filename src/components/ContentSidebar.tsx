import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import DownloadButton from "@/components/ui/download-button";
import { Github, Download, File, FileText, FileImage, FileArchive, FileCode } from "lucide-react";
import { ClientTime } from "@/components/ui/client-time";
import { formatFileSize } from "@/lib/utils";
import { getCreationFileDownloadUrl } from "@/actions/creations/downloadCreationFile";
import { getModelFileDownloadUrl } from "@/actions/models/downloadModelFile";
import { getModelFileUrl } from "@/actions/models/getModelFileUrl";
import { useState } from "react";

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
  onModelDownload?: () => void;

  // Creation-specific props
  modelName?: string;
  modelSlug?: string;
  onDownload?: () => void;
  files?: {
    id: number;
    fileName: string;
    fileUrl: string;
    fileSize: number;
    fileType: string;
  }[];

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
  repoLink,
  modelName,
  modelSlug,
  onDownload,
  onModelDownload,
  files = [],
  className,
}: ContentSidebarProps) {
  const isModel = modelType !== undefined;
  const [downloadingFileId, setDownloadingFileId] = useState<number | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  // Function to download a single file
  const handleFileDownload = async (fileId: number) => {
    try {
      setDownloadingFileId(fileId);
      if (isModel) {
        // For model files
        const downloadUrl = await getModelFileUrl(Number(fileId));
        window.open(downloadUrl, "_blank");
      } else {
        // For creation files
        const downloadUrl = await getCreationFileDownloadUrl(fileId);
        window.open(downloadUrl, "_blank");
      }
    } catch (error) {
      console.error("Error downloading file:", error);
    } finally {
      setDownloadingFileId(null);
    }
  };

  // Function to handle model download button click
  const handleModelDownload = async () => {
    if (onModelDownload) {
      setIsDownloading(true);
      try {
        await onModelDownload();
      } catch (error) {
        console.error("Error downloading model:", error);
      } finally {
        setIsDownloading(false);
      }
    }
  };

  return (
    <div className={`sticky top-24 space-y-6 max-w-full ${className || ""}`}>
      <div className="rounded-lg border bg-card p-4 shadow-sm">
        <h3 className="font-medium mb-3">
          About this {isModel ? "Model" : "Creation"}
        </h3>

        {summary && (
          <>
            <p className="text-sm text-muted-foreground mb-4 break-words overflow-hidden" style={{ wordWrap: 'break-word', overflowWrap: 'break-word', hyphens: 'auto' }}>{summary}</p>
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
            <ClientTime
              date={timePosted}
              className="text-sm"
            />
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

          {/* Repository link for models */}
          {repoLink && (
            <>
              <Separator className="my-4" />
              <div>
                <p className="text-sm text-muted-foreground mb-2">Repository</p>
                <Button asChild variant="default" className="w-full">
                  <a href={repoLink} target="_blank" rel="noopener noreferrer">
                    <Github className="mr-2 h-4 w-4" />
                    View Repository
                  </a>
                </Button>
              </div>
            </>
          )}

          {/* Files section for models */}
          {isModel && onModelDownload && (
            <>
              <Separator className="my-4" />
              <div>
                <p className="text-sm text-muted-foreground mb-2">Files</p>

                {/* File list */}
                {files && files.length > 0 ? (
                  <div className="space-y-2 mb-4">
                    {files.map((file) => {
                      // Determine icon based on file type
                      let FileIcon = FileText;
                      if (file.fileType.startsWith('image/')) {
                        FileIcon = FileImage;
                      } else if (file.fileType.includes('zip') || file.fileType.includes('compressed')) {
                        FileIcon = FileArchive;
                      } else if (file.fileType.includes('code') || file.fileType.includes('javascript') || file.fileType.includes('python')) {
                        FileIcon = FileCode;
                      }

                      return (
                        <button
                          key={file.id}
                          className="flex items-start p-2 rounded-md border border-border hover:bg-accent/50 transition-colors w-full text-left"
                          onClick={() => handleFileDownload(file.id)}
                          disabled={downloadingFileId === file.id}
                        >
                          <FileIcon className="h-4 w-4 mt-0.5 mr-2 flex-shrink-0 text-muted-foreground" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{file.fileName}</p>
                            <p className="text-xs text-muted-foreground">
                              {downloadingFileId === file.id ? "Downloading..." : formatFileSize(file.fileSize)}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground mb-4">No files available</p>
                )}

                {/* Download button */}
                <DownloadButton
                  variant="default"
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={handleModelDownload}
                  disabled={isDownloading}
                />
              </div>
            </>
          )}

          {/* Files section for creations */}
          {!isModel && onDownload && (
            <>
              <Separator className="my-4" />
              <div>
                <p className="text-sm text-muted-foreground mb-2">Files</p>

                {/* File list */}
                {files && files.length > 0 ? (
                  <div className="space-y-2 mb-4">
                    {files.map((file) => {
                      // Determine icon based on file type
                      let FileIcon = FileText;
                      if (file.fileType.startsWith('image/')) {
                        FileIcon = FileImage;
                      } else if (file.fileType.includes('zip') || file.fileType.includes('compressed')) {
                        FileIcon = FileArchive;
                      } else if (file.fileType.includes('code') || file.fileType.includes('javascript') || file.fileType.includes('python')) {
                        FileIcon = FileCode;
                      }

                      return (
                        <button
                          key={file.id}
                          className="flex items-start p-2 rounded-md border border-border hover:bg-accent/50 transition-colors w-full text-left"
                          onClick={() => handleFileDownload(file.id)}
                          disabled={downloadingFileId === file.id}
                        >
                          <FileIcon className="h-4 w-4 mt-0.5 mr-2 flex-shrink-0 text-muted-foreground" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{file.fileName}</p>
                            <p className="text-xs text-muted-foreground">
                              {downloadingFileId === file.id ? "Downloading..." : formatFileSize(file.fileSize)}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground mb-4">No files available</p>
                )}

                {/* Download button */}
                <DownloadButton
                  variant="default"
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={onDownload}
                />
              </div>
            </>
          )}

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
