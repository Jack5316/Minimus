"use client";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export default function DownloadButton() {
  const handleDownload = () => {
    // Replace with your file download logic
    const fileId = "1umbElZrrfAOBAQDn7iehVzjGjVXjVk2y"; // Replace with your actual file ID from Google Drive
    const downloadUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = "stable-diffusion-gui.zip"; // Default filename
    link.click(); // Programmatically click the link to download
  };

  return (
    <Button variant="default" size="lg" className="w-full mt-4 flex gap-2" onClick={handleDownload}>
      <Download className="h-4 w-4" /> Download
    </Button>
  );
}
