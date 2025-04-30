"use client";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";

interface DownloadButtonProps {
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
}

export default function DownloadButton({ disabled = false, loading = false, onClick }: DownloadButtonProps) {
  const handleDownload = () => {
    if (onClick) {
      onClick();
      return;
    }
    // Default download logic
    const fileId = "1umbElZrrfAOBAQDn7iehVzjGjVXjVk2y";
    const downloadUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = "stable-diffusion-gui.zip";
    link.click();
  };

  return (
    <Button 
      variant="default" 
      size="lg" 
      className="w-full mt-4 flex gap-2" 
      onClick={handleDownload}
      disabled={disabled || loading}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Download className="h-4 w-4" />
      )}
      Download
    </Button>
  );
}
