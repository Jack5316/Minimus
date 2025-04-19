"use client";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useState } from "react";

interface DownloadButtonProps {
  downloadUrl?: string;
  onClick?: () => void;
  filename?: string;
  variant?: "default" | "outline" | "secondary" | "destructive" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
  disabled?: boolean;
}

export default function DownloadButton({
  downloadUrl,
  onClick,
  filename,
  variant = "default",
  size = "lg",
  className = "w-full mt-4 flex gap-2",
  disabled = false
}: DownloadButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleDownload = async () => {
    if (disabled || isLoading) return;

    setIsLoading(true);

    try {
      if (onClick) {
        // Use the provided onClick handler
        await onClick();
      } else if (downloadUrl) {
        // Use the provided download URL
        window.open(downloadUrl, "_blank");
      }
    } catch (error) {
      console.error("Error downloading file:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      onClick={handleDownload}
      disabled={disabled || isLoading}
    >
      <Download className="h-4 w-4" />
      {isLoading ? "Downloading..." : "Download"}
    </Button>
  );
}
