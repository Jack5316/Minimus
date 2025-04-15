"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface ModeratorApplicationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function ModeratorApplicationDialog({
  isOpen,
  onClose,
  onSuccess
}: ModeratorApplicationDialogProps) {
  const [reason, setReason] = useState("");
  const [agreedToTerms1, setAgreedToTerms1] = useState(false);
  const [agreedToTerms2, setAgreedToTerms2] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const router = useRouter();

  const handleSubmit = async () => {
    if (!reason.trim()) {
      toast.error("Please provide a reason for your application");
      return;
    }

    if (!agreedToTerms1 || !agreedToTerms2) {
      toast.error("You must agree to all terms to apply");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/user/moderator-application", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reason,
          agreedToTerms1,
          agreedToTerms2,
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        toast.success("Application submitted successfully!");
        onSuccess();
        onClose();
        router.refresh();
      } else {
        toast.error(data.error || "Failed to submit application");
      }
    } catch (error) {
      console.error("Error submitting application:", error);
      toast.error("An error occurred while submitting your application");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Apply to become a Moderator</DialogTitle>
          <DialogDescription>
            Moderators help maintain the quality and safety of our platform. Share why you&apos;d like to become a moderator.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="reason">Why do you want to be a moderator?</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why you would make a good moderator..."
              className="min-h-[100px]"
            />
          </div>
          
          <div className="space-y-4 pt-2">
            <div className="flex items-start space-x-2">
              <Checkbox 
                id="terms1" 
                checked={agreedToTerms1}
                onCheckedChange={(checked) => setAgreedToTerms1(checked as boolean)}
              />
              <div className="grid gap-1.5 leading-none">
                <Label
                  htmlFor="terms1"
                  className="text-sm font-normal leading-snug text-muted-foreground"
                >
                  I agree to uphold community guidelines and moderate content fairly and impartially.
                </Label>
              </div>
            </div>
            
            <div className="flex items-start space-x-2">
              <Checkbox 
                id="terms2" 
                checked={agreedToTerms2}
                onCheckedChange={(checked) => setAgreedToTerms2(checked as boolean)}
              />
              <div className="grid gap-1.5 leading-none">
                <Label
                  htmlFor="terms2"
                  className="text-sm font-normal leading-snug text-muted-foreground"
                >
                  I understand that moderator privileges can be revoked at any time if I violate the moderator code of conduct.
                </Label>
              </div>
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            disabled={isSubmitting || !reason.trim() || !agreedToTerms1 || !agreedToTerms2}
          >
            {isSubmitting ? "Submitting..." : "Submit Application"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}