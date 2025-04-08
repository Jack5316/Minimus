"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

interface ModeratorBadgeProps {
  className?: string;
}

export function ModeratorBadge({ className }: ModeratorBadgeProps) {
  const [isManagementLoading, setIsManagementLoading] = useState(false);
  
  const handleManageClick = () => {
    setIsManagementLoading(true);
    
    // This will be implemented later - for now just show toast
    setTimeout(() => {
      toast.info("Moderator management page coming soon");
      setIsManagementLoading(false);
    }, 500);
  };
  
  return (
    <Card className={`hover:shadow-md transition-shadow duration-300 ${className}`}>
      <CardHeader className="pb-3 border-b">
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-amber-500" />
          <span>Moderator Status</span>
          <Badge className="ml-auto bg-amber-500/20 text-amber-600 hover:bg-amber-500/30 border border-amber-500/50">
            <Shield className="h-3 w-3 mr-1 fill-amber-500" />
            PRO
          </Badge>
        </CardTitle>
        <CardDescription>
          You have moderator privileges on the platform
        </CardDescription>
      </CardHeader>
      
      <CardContent className="pt-4">
        <div className="space-y-4">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-md text-sm text-amber-800">
            <p className="flex items-center gap-1.5 font-medium mb-1">
              <Shield className="h-4 w-4 text-amber-600" />
              Moderator privileges
            </p>
            <ul className="list-disc list-inside space-y-1 text-amber-700 pl-1">
              <li>Review and approve new submissions</li>
              <li>Remove inappropriate content</li>
              <li>Assist users with technical issues</li>
              <li>Enforce community guidelines</li>
            </ul>
          </div>
          
          <Button 
            variant="outline" 
            className="w-full group hover:bg-amber-50 border-amber-200 hover:border-amber-300 text-amber-700"
            onClick={handleManageClick}
            disabled={isManagementLoading}
          >
            <span className="mr-2 group-hover:translate-x-1 transition-transform duration-300">
              {isManagementLoading ? "Loading..." : "Manage Moderator Tools"}
            </span>
            <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}