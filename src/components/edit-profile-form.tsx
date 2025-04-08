"use client";

import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { CheckCircle2, AlertCircle } from "lucide-react"
import { MinimisUser, RoleType } from "@prisma/client";
import AvatarGenerator from "@/components/AvatarGenerator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface EditProfileFormProps extends React.ComponentProps<"div"> {
  user: MinimisUser | null;
  onCancel: (updatedUser?: MinimisUser) => void;
}

type AvatarValue = {
  color: string;
  emoji: string;
};

export function EditProfileForm({
  className,
  user,
  onCancel,
  ...props
}: EditProfileFormProps) {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Local state for form fields
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<RoleType>(RoleType.student); // "student", "teacher", or "universityPartner"
  const [username, setUsername] = useState("");
  
  // Avatar state
  const [avatarUpdated, setAvatarUpdated] = useState(false);

  // Initialize form with user data
  useEffect(() => {
    if (user) {
      setEmail(user.email || "");
      setRole(user.userRole || "student");
      setUsername(user.username || "");
    }
  }, [user]);

  // Handle avatar save
  const handleAvatarSave = async (type: 'notionStyle', value: string | { color: string; emoji: string }) => {
    // Ensure value is of the correct type
    const avatarValue = typeof value === 'object' ? value as AvatarValue : { color: "", emoji: "" };
    try {
      // The correct API endpoint is /api/user/update-avatar/route.ts
      const response = await fetch("/api/user/update-avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          avatarType: type,
          avatarValue: avatarValue,
        }),
      });

      console.log("Avatar update response:", response.status);
      const data = await response.json();
      console.log("Avatar update data:", data);

      if (!response.ok) {
        setError(data.error || "Failed to update avatar. Please try again.");
        return;
      }

      setAvatarUpdated(true);
      setSuccess(true);
      
      // Update user with new avatar data
      if (user) {
        const updatedUser = {
          ...user,
          avatarType: type,
          avatarColor: avatarValue.color,
          avatarEmoji: avatarValue.emoji
        };
        
        // Close form and return updated user data
        setTimeout(() => {
          onCancel(updatedUser);
        }, 1500);
      }
    } catch (error) {
      console.error("Avatar update error:", error);
      setError("An unexpected error occurred while updating avatar. Please try again.");
    }
  };

  // Handle form submission
  async function handleUpdateProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    try {
      // Call your /api/user/update endpoint
      const response = await fetch("/api/user/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          userRole: role,
          username,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to update profile. Please try again.");
        return;
      }

      setSuccess(true);
      
      // Update user with new profile data
      if (user) {
        const updatedUser = {
          ...user,
          email,
          userRole: role,
          username
        };
        
        // Close form and return updated user data
        setTimeout(() => {
          onCancel(updatedUser);
        }, 1500);
      }
    } catch (error) {
      console.error("Profile update error:", error);
      setError("An unexpected error occurred. Please try again.");
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      {success && !avatarUpdated && (
        <Alert className="bg-green-50 border-green-500">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertTitle>Success</AlertTitle>
          <AlertDescription>
            Your profile has been updated successfully!
          </AlertDescription>
        </Alert>
      )}
      {success && avatarUpdated && (
        <Alert className="bg-green-50 border-green-500">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertTitle>Success</AlertTitle>
          <AlertDescription>
            Your avatar has been updated successfully!
          </AlertDescription>
        </Alert>
      )}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="profile">Profile Info</TabsTrigger>
          <TabsTrigger value="avatar">Avatar</TabsTrigger>
        </TabsList>
        
        <TabsContent value="profile">
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <form onSubmit={handleUpdateProfile} className="p-6">
                <div className="flex flex-col gap-6">
                  <div className="flex flex-col items-center text-center">
                    <h1 className="text-2xl font-bold">Edit Profile</h1>
                    <p className="text-balance text-muted-foreground">
                      Update your personal information
                    </p>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="minimis@example.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      type="text"
                      placeholder="coolAIexplorer123"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                    <p className="text-sm text-muted-foreground">
                      Choose a fun, anonymous username
                    </p>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="accountType">Account Type</Label>
                    <Select
                      value={role}
                      onValueChange={(val) => setRole(val as RoleType)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select your role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={RoleType.student}>Student</SelectItem>
                        <SelectItem value={RoleType.teacher}>Teacher</SelectItem>
                        <SelectItem value={RoleType.universityPartner}>University Partner</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex gap-3 justify-end">
                    <Button type="button" variant="outline" onClick={() => onCancel()}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      Save Changes
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="avatar">
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <AvatarGenerator 
                initialType="notionStyle"
                initialValue={user ? { 
                  color: user.avatarColor || "#FFD4DB", 
                  emoji: user.avatarEmoji || "🦊" 
                } : undefined}
                onSave={handleAvatarSave} 
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}