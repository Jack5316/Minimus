"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Flag } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";

interface ReportButtonProps {
  contentType: "model" | "creation" | "modelComment" | "creationComment";
  contentId: number;
  variant?: "default" | "outline" | "secondary" | "destructive" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

export function ReportButton({
  contentType,
  contentId,
  variant = "ghost",
  size = "sm",
}: ReportButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async () => {
    if (!reason.trim()) {
      setError("Please provide a reason for reporting this content");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contentType,
          contentId,
          reason: reason,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          // User is not logged in
          router.push("/login");
          return;
        }
        throw new Error(data.error || "Failed to submit report");
      }

      setSuccess(true);
      
      // Reset form after success
      setTimeout(() => {
        setIsOpen(false);
        setTimeout(() => {
          setSuccess(false);
          setReason("");
        }, 300);
      }, 1500);

    } catch (error) {
      console.error("Error submitting report:", error);
      setError(error instanceof Error ? error.message : "An unknown error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} size={size} className="gap-1">
          <Flag className="h-4 w-4" />
          <span className="hidden sm:inline">Report</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Report Content</DialogTitle>
          <DialogDescription>
            Please let us know why you&apos;re reporting this content. Our moderators will review your report.
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="flex flex-col items-center justify-center py-6">
            <div className="rounded-full bg-green-100 p-3 mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-green-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-center">Report Submitted</h3>
            <p className="text-sm text-center text-muted-foreground mt-2">
              Thank you for helping keep our community safe. Our moderators will review your report.
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <label htmlFor="report-details" className="text-sm font-medium">
                  Reason for reporting
                </label>
                <Textarea
                  id="report-details"
                  placeholder="Please explain why you're reporting this content..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="min-h-[120px]"
                />
              </div>

              {error && (
                <div className="text-sm text-red-500 mt-2">{error}</div>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Report"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}