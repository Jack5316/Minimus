"use client";

import { useState, useEffect } from "react";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare, ExternalLink } from "lucide-react";
import Link from "next/link";

interface Comment {
  id: number;
  content: string;
  createdAt: string;
  type: "model" | "creation";
  contentId: number;
  contentTitle: string;
  contentSlug: string;
  user: {
    username: string;
    avatarEmoji?: string | null;
    avatarColor?: string | null;
  };
}

export function UserCommentsList() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(true); // 假设用户已登录，直到API告诉我们相反

  // Fetch user comments on component mount
  useEffect(() => {
    fetchComments();
  }, []);

  const fetchComments = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/user/comments");
      const data = await response.json();
      
      if (!response.ok) {
        if (response.status === 401) {
          setIsLoggedIn(false);
          return;
        }
        throw new Error(data.error || "Failed to fetch comments");
      }

      setComments(data.comments || []);
    } catch (error) {
      console.error("Error fetching comments:", error);
      setError(error instanceof Error ? error.message : "An unknown error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="p-6 border rounded-lg bg-blue-50 text-blue-800">
        <h3 className="text-lg font-semibold mb-2">Authentication Required</h3>
        <p>You need to be logged in to view your comments.</p>
        <Button asChild className="mt-4">
          <Link href="/login">Log In</Link>
        </Button>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 border rounded-lg bg-red-50 text-red-800">
        <h3 className="text-lg font-semibold mb-2">Error Loading Comments</h3>
        <p>{error}</p>
        <Button onClick={fetchComments} className="mt-4" variant="outline">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <Card className="w-full shadow-sm">
      <CardHeader className="bg-slate-50 rounded-t-lg">
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" />
          <span>Your Comments</span>
        </CardTitle>
        <CardDescription>See all comments you&apos;ve made on models and creations</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="bg-primary/10 rounded-full p-4 mb-4">
              <MessageSquare className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-medium mb-2">No Comments Yet</h3>
            <p className="text-muted-foreground max-w-md">
              You haven&apos;t commented on any models or creations yet. Explore the site and engage with the community!
            </p>
            <div className="flex gap-3 mt-6">
              <Button asChild variant="outline">
                <Link href="/models">Explore Models</Link>
              </Button>
              <Button asChild>
                <Link href="/creations">Explore Creations</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="divide-y">
            {comments.map((comment) => (
              <div key={`${comment.type}-${comment.id}`} className="p-4 hover:bg-slate-50">
                <div className="mb-2">
                  <Link
                    href={`/${comment.type === "model" ? "models" : "creations"}/${comment.contentSlug}`}
                    className="font-medium text-primary hover:underline flex items-center gap-1"
                  >
                    {comment.contentTitle} <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  <div className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                  </div>
                </div>
                <div className="text-sm">
                  {comment.content.length > 150 
                    ? comment.content.substring(0, 150) + "..."
                    : comment.content}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}