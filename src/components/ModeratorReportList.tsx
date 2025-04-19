"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Flag } from "lucide-react";

export default function ModeratorReportList() {
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  
  useEffect(() => {
    // Just for testing, set to true after delay
    const timer = setTimeout(() => {
      setLoading(false);
      setIsAuthorized(true);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);
  
  if (loading) {
    return (
      <div className="p-6 border rounded-lg">
        <div className="flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <span className="ml-2">Loading reports...</span>
        </div>
      </div>
    );
  }
  
  if (!isAuthorized) {
    return (
      <div className="p-6 border rounded-lg bg-amber-50 text-amber-800">
        <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
        <p>You don&apos;t have permission to view this content. Only administrators and moderators can access the moderation panel.</p>
      </div>
    );
  }
  
  return (
    <div className="w-full shadow-sm rounded-lg border bg-white">
      <div className="bg-slate-50 rounded-t-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flag className="h-5 w-5 text-red-500" />
            <span className="font-semibold">Reported Content</span>
          </div>
          <div>
            <Tabs defaultValue="all">
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="pending">Pending</TabsTrigger>
                <TabsTrigger value="resolved">Resolved</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
      </div>
      <div className="p-6">
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="bg-slate-100 rounded-full p-4 mb-4">
            <Flag className="h-8 w-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium mb-2">No Reports Found</h3>
          <p className="text-muted-foreground max-w-md">
            There are no reports to moderate at the moment.
          </p>
          <Button className="mt-4" variant="outline">
            Refresh Reports
          </Button>
        </div>
      </div>
    </div>
  );
}