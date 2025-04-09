"use client";

import { useState, useEffect } from "react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, XCircle, UserCheck, Clock, Users } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface ModeratorApplication {
  id: number;
  userId: number;
  username: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  avatarColor?: string;
  avatarEmoji?: string;
}

export function ModeratorApplicationsReview() {
  const [applications, setApplications] = useState<ModeratorApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingIds, setProcessingIds] = useState<number[]>([]);
  
  const router = useRouter();
  
  const fetchApplications = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/user/moderator-applications");
      const data = await response.json();
      
      if (response.ok) {
        setApplications(data.applications || []);
      } else {
        toast.error(data.error || "Failed to load applications");
      }
    } catch (error) {
      console.error("Error fetching applications:", error);
      toast.error("An error occurred while loading applications");
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchApplications();
  }, []);
  
  const handleApprove = async (applicationId: number) => {
    setProcessingIds((ids) => [...ids, applicationId]);
    
    try {
      const response = await fetch(`/api/user/moderator-applications/${applicationId}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "approved",
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        toast.success("Application approved successfully");
        fetchApplications();
      } else {
        toast.error(data.error || "Failed to approve application");
      }
    } catch (error) {
      console.error("Error approving application:", error);
      toast.error("An error occurred while approving the application");
    } finally {
      setProcessingIds((ids) => ids.filter((id) => id !== applicationId));
    }
  };
  
  const handleReject = async (applicationId: number) => {
    setProcessingIds((ids) => [...ids, applicationId]);
    
    try {
      const response = await fetch(`/api/user/moderator-applications/${applicationId}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "rejected",
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        toast.success("Application rejected");
        fetchApplications();
      } else {
        toast.error(data.error || "Failed to reject application");
      }
    } catch (error) {
      console.error("Error rejecting application:", error);
      toast.error("An error occurred while rejecting the application");
    } finally {
      setProcessingIds((ids) => ids.filter((id) => id !== applicationId));
    }
  };
  
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-6">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-muted-foreground">Loading applications...</p>
      </div>
    );
  }
  
  if (applications.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Moderator Applications
          </CardTitle>
          <CardDescription>
            Review and approve moderator applications from users
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <div className="bg-primary/10 rounded-full p-5 mb-4">
              <UserCheck className="h-10 w-10 text-primary" strokeWidth={1.5} />
            </div>
            <h3 className="text-xl font-medium mb-2">No pending applications</h3>
            <p className="text-muted-foreground max-w-md">
              There are currently no pending moderator applications to review.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          Moderator Applications
        </CardTitle>
        <CardDescription>
          Review and approve moderator applications from users
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {applications.map((application) => (
            <div 
              key={application.id} 
              className="border rounded-lg p-4 hover:shadow-sm transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  {application.avatarEmoji && application.avatarColor ? (
                    <div 
                      className="rounded-full p-1 flex items-center justify-center"
                      style={{ backgroundColor: application.avatarColor, width: '2.5rem', height: '2.5rem' }}
                    >
                      <span className="text-xl">{application.avatarEmoji}</span>
                    </div>
                  ) : (
                    <div className="bg-primary/10 rounded-full p-2">
                      <UserCheck className="text-primary h-6 w-6" />
                    </div>
                  )}
                  <div>
                    <h4 className="font-medium">{application.username}</h4>
                    <p className="text-sm text-muted-foreground">
                      Applied {new Date(application.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <Badge 
                  variant={
                    application.status === "pending" ? "outline" :
                    application.status === "approved" ? "success" : "destructive"
                  }
                  className="flex gap-1 items-center"
                >
                  {application.status === "pending" && <Clock className="h-3 w-3" />}
                  {application.status === "approved" && <CheckCircle className="h-3 w-3" />}
                  {application.status === "rejected" && <XCircle className="h-3 w-3" />}
                  <span className="capitalize">{application.status}</span>
                </Badge>
              </div>
              
              <Separator className="my-3" />
              
              <div className="text-sm">
                <h5 className="font-medium mb-1">Reason for application:</h5>
                <p className="text-muted-foreground">{application.reason}</p>
              </div>
              
              {application.status === "pending" && (
                <div className="flex gap-2 mt-4 justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleReject(application.id)}
                    disabled={processingIds.includes(application.id)}
                    className="text-destructive hover:text-destructive border-destructive/50 hover:border-destructive hover:bg-destructive/10"
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleApprove(application.id)}
                    disabled={processingIds.includes(application.id)}
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Approve
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}