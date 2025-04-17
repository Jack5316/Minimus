"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MinimisUser as PrismaMinimisUser } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GalleryCard } from "@/components/GalleryCard";
import { EditProfileForm } from "@/components/edit-profile-form";
import { ModeratorApplicationDialog } from "@/components/ModeratorApplicationDialog";
import { ModeratorApplicationsReview } from "@/components/ModeratorApplicationsReview";
import { ThumbsUp, Folder, Square, SquareDashed, User, PenSquare, ChevronRight, Award, BookOpen, Shield, Crown } from "lucide-react";
import AvatarGenerator from "@/components/AvatarGenerator";


import { RoleType } from "@prisma/client";

// Extended MinimisUser type with required fields for the UI
interface MinimisUser {
  userID: number;
  email: string;
  username: string;
  userRole: RoleType;
  isBanned: boolean;
  isModerator: boolean;
  isAdmin: boolean;
  avatarColor: string | null;
  avatarEmoji: string | null;
  avatarType: string | null;
  avatarValue: string | null;

}

// Define interface for creation data
interface CreationData {
  creationID: number;
  title?: string;
  summary?: string;
  description?: string;
  imageUrl?: string;
  slug?: string;
}

// Define interface for comment data
interface CommentData {
  id: number;
  content: string;
  createdAt: string;
  creationId: number;
  creationTitle?: string;
  creationSlug?: string;
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { GalleryCard } from "@/components/GalleryCard";
import { EditProfileForm } from "@/components/edit-profile-form";
import { ModeratorApplicationDialog } from "@/components/ModeratorApplicationDialog";
import { ModeratorApplicationsReview } from "@/components/ModeratorApplicationsReview";
import { ThumbsUp, Folder, MessageSquare, User, PenSquare, ChevronRight, Award, BookOpen, Shield, Crown } from "lucide-react";
import Link from "next/link";
import { Plus } from "lucide-react";


// Fix unescaped entities
const avatarDescription = "Pick a fun emoji and color to represent you!";

// Replace unescaped entities in the content
const upgradeText = "You haven&apos;t created any content yet. Get started by exploring models and creating your first project!";
const likedText = "You haven&apos;t liked any creations yet. Explore the community creations to find inspiring projects!";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<MinimisUser | null>(null);
  const [creations, setCreations] = useState<CreationData[]>([]);
  const [likedCreations, setLikedCreations] = useState<CreationData[]>([]);
  const [userComments, setUserComments] = useState<CommentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingAvatar, setIsEditingAvatar] = useState(false);
  const [isModeratorDialogOpen, setIsModeratorDialogOpen] = useState(false);
  const [moderatorApplicationStatus, setModeratorApplicationStatus] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch("/api/user");
        const data = await response.json();
        if (response.ok && data.user) {
          console.log("User data loaded:", data.user);
          console.log("Avatar data:", {
            color: data.user.avatarColor,
            emoji: data.user.avatarEmoji,
            type: data.user.avatarType,
            value: data.user.avatarValue
          });
          setUser(data.user);
          fetchUserCreations();
          fetchLikedCreations();

          fetchUserComments();
          checkModeratorApplicationStatus();

        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };

    const checkModeratorApplicationStatus = async () => {
      try {
        const response = await fetch("/api/user/moderator-application/status");
        const data = await response.json();

        if (response.ok && data.status) {
          setModeratorApplicationStatus(data.status);
        }
      } catch (error) {
        console.error("Error checking moderator application status:", error);
      }
    };

    const fetchUserCreations = async () => {
      try {
        // Use the new API endpoint that uses user ID from the cookie
        const response = await fetch("/api/user/creations");
        const data = await response.json();
        if (response.ok && data.creations) {
          // Ensure we have all required fields
          const formattedCreations = data.creations.map((creation: CreationData) => {
            console.log("Raw creation data:", creation);
            return {
              creationID: typeof creation.creationID === 'string' ? parseInt(creation.creationID) : creation.creationID,
              title: creation.title || "Untitled Creation",
              summary: creation.summary || creation.description?.substring(0, 100) || "No description",
              imageUrl: creation.imageUrl || "/gallery-placeholder.svg",
            };
          });
          setCreations(formattedCreations);
          console.log("User creations loaded:", formattedCreations);
        } else {
          console.error("Failed to fetch user creations:", data.error);
          setCreations([]);
        }
      } catch (error) {
        console.error("Error fetching user creations:", error);
        setCreations([]);
      } finally {
        setLoading(false);
      }
    };

    const fetchLikedCreations = async () => {
      try {
        // Use the new API endpoint that uses user ID from the cookie
        const response = await fetch("/api/user/liked");
        const data = await response.json();
        if (response.ok && data.creations) {
          // Ensure we have all required fields
          const formattedCreations = data.creations.map((creation: CreationData) => {
            console.log("Raw liked creation data:", creation);
            return {
              creationID: typeof creation.creationID === 'string' ? parseInt(creation.creationID) : creation.creationID,
              title: creation.title || "Untitled Creation",
              summary: creation.summary || creation.description?.substring(0, 100) || "No description",
              imageUrl: creation.imageUrl || "/gallery-placeholder.svg",
              slug: creation.slug,
            };
          });
          setLikedCreations(formattedCreations);
          console.log("Liked creations loaded:", formattedCreations);
        } else {
          console.error("Failed to fetch liked creations:", data.error);
          setLikedCreations([]);
        }
      } catch (error) {
        console.error("Error fetching liked creations:", error);
        setLikedCreations([]);
      }
    };
    
    const fetchUserComments = async () => {
      try {
        // Fetch user comments from API
        const response = await fetch("/api/user/comments");
        const data = await response.json();
        if (response.ok && data.comments) {
          setUserComments(data.comments);
          console.log("User comments loaded:", data.comments);
        } else {
          console.error("Failed to fetch user comments:", data.error);
          setUserComments([]);
        }
      } catch (error) {
        console.error("Error fetching user comments:", error);
        setUserComments([]);
      }
    };

    fetchUserData();
    checkModeratorApplicationStatus();
  }, []);

  if (loading) {
    return (
      <div className="container py-8 flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-muted-foreground">Loading profile data...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <div className="container py-8">You&apos;re not logged in. You&apos;ll need to log in to view your profile.</div>;
  }

  return (
    <div className="container py-8 flex flex-col gap-8">
      {/* Profile Section */}
      {isEditing ? (
        <EditProfileForm
          user={user}
          onCancel={(updatedUser) => {
            if (updatedUser) {
              // Update user data without refresh
              setUser(updatedUser);
            }
            setIsEditing(false);
          }}
        />
      ) : isEditingAvatar ? (
        <div className="w-full max-w-md mx-auto">
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <div className="p-6">
                <div className="flex flex-col items-center text-center mb-6">
                  <h1 className="text-2xl font-bold">Choose Your Avatar</h1>
                  <p className="text-balance text-muted-foreground">
                    {avatarDescription}
                  </p>
                </div>
                <AvatarGenerator
                  initialType="notionStyle"
                  initialValue={user ? {
                    color: user.avatarColor || "#FFD4DB",
                    emoji: user.avatarEmoji || "🦊"
                  } : undefined}
                  onSave={async (type, value) => {
                    try {
                      const response = await fetch("/api/user/update-avatar", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          avatarType: type,
                          avatarValue: value,
                        }),
                      });

                      if (!response.ok) {
                        throw new Error("Failed to update avatar");
                      }

                      window.location.reload();
                    } catch (error) {
                      console.error("Avatar update error:", error);
                    }
                  }}
                />
                <div className="flex justify-end mt-6">
                  <Button variant="outline" onClick={() => setIsEditingAvatar(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="flex gap-4 flex-col md:flex-row">
          {/* Profile Card */}
          <Card className="w-full md:w-1/2 border shadow hover:shadow-md transition-shadow duration-300">
            <CardHeader className="border-b pb-4">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {user && user.avatarEmoji && user.avatarColor ? (
                    <div
                      className="rounded-full p-1 flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
                      style={{ backgroundColor: user.avatarColor, width: '2.5rem', height: '2.5rem' }}
                      onClick={() => setIsEditingAvatar(true)}
                    >
                      <span className="text-xl">{user.avatarEmoji}</span>
                    </div>
                  ) : (
                    <div
                      className="bg-primary/10 rounded-full p-2 cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => setIsEditingAvatar(true)}
                    >
                      <User className="text-primary h-6 w-6" />
                    </div>
                  )}
                  <span>Profile</span>
                </div>
                <Button
                  variant="outline"
                  className="gap-2 hover:bg-primary hover:text-white transition-colors"
                  onClick={() => setIsEditing(true)}
                >
                  <PenSquare className="h-4 w-4" />
                  Edit
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-5">
                {/* Avatar Display */}
                <div className="flex flex-col items-center pb-6 mb-4 border-b">
                  {user.avatarEmoji && user.avatarColor ? (
                    <div
                      className="rounded-full p-2 flex items-center justify-center mb-3 cursor-pointer hover:scale-105 transition-transform"
                      style={{ backgroundColor: user.avatarColor, width: '5rem', height: '5rem' }}
                      onClick={() => setIsEditingAvatar(true)}
                    >
                      <span className="text-4xl">{user.avatarEmoji}</span>
                    </div>
                  ) : (
                    <div
                      className="bg-primary/10 rounded-full p-4 mb-3 cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => setIsEditingAvatar(true)}
                    >
                      <User className="text-primary h-12 w-12" />
                    </div>
                  )}
                  <span className="text-lg font-medium">{user.username}</span>
                  <span className="text-sm text-muted-foreground">Click your avatar to change it!</span>
                </div>

                <div className="border-b pb-3 group hover:bg-slate-50 p-2 rounded-md transition-colors">
                  <h3 className="text-sm font-medium text-muted-foreground">Email</h3>
                  <p className="mt-1 text-lg">{user.email}</p>
                </div>
                <div className="border-b pb-3 group hover:bg-slate-50 p-2 rounded-md transition-colors">
                  <h3 className="text-sm font-medium text-muted-foreground">Username</h3>
                  <p className="mt-1 text-lg font-medium">{user.username}</p>
                </div>
                <div className="group hover:bg-slate-50 p-2 rounded-md transition-colors">
                  <h3 className="text-sm font-medium text-muted-foreground">Role</h3>
                  <p className="mt-1 text-lg capitalize">
                    <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-medium text-primary">
                      {user.userRole}
                    </span>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Right Card - User Stats */}
          <Card className="w-full md:w-1/2 border shadow hover:shadow-md transition-shadow duration-300">
            <CardHeader className="border-b pb-4">
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                User Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col items-center justify-center p-4 bg-primary/5 rounded-lg hover:bg-primary/10 transition-colors cursor-default">
                  <span className="text-3xl font-bold text-primary">{creations.length}</span>
                  <span className="text-sm text-muted-foreground mt-1">Total Creations</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 bg-primary/5 rounded-lg hover:bg-primary/10 transition-colors cursor-default">
                  <span className="text-3xl font-bold text-primary">{likedCreations.length}</span>
                  <span className="text-sm text-muted-foreground mt-1">Liked Items</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 bg-primary/5 rounded-lg hover:bg-primary/10 transition-colors cursor-default">
                  <span className="text-3xl font-bold text-primary">1</span>
                  <span className="text-sm text-muted-foreground mt-1">User Level</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 bg-primary/5 rounded-lg hover:bg-primary/10 transition-colors cursor-default">
                  <span className="text-3xl font-bold text-primary">{user.isModerator ? "Yes" : "No"}</span>
                  <span className="text-sm text-muted-foreground mt-1">Moderator</span>
                </div>
              </div>
              <div className="mt-6">
                {!user.isModerator && !(user.isAdmin ?? false) && moderatorApplicationStatus !== "pending" && moderatorApplicationStatus !== "rejected" && (
                  <Button
                    variant="outline"
                    className="w-full group hover:bg-primary hover:text-white transition-colors"
                    onClick={() => setIsModeratorDialogOpen(true)}
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    <span className="mr-2 group-hover:translate-x-1 transition-transform duration-300">
                      Apply to be a Moderator
                    </span>
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                  </Button>
                )}

                {!user.isModerator && !(user.isAdmin ?? false) && moderatorApplicationStatus === "rejected" && (
                  <Button
                    variant="outline"
                    className="w-full bg-red-50 border-red-200 text-red-700 hover:bg-red-100 hover:border-red-300"
                    onClick={() => setIsModeratorDialogOpen(true)}
                  >
                    <span className="flex items-center">
                      <Shield className="h-4 w-4 mr-2 text-red-500" />
                      Application declined - Reapply
                    </span>
                  </Button>
                )}

                {user.isModerator && !(user.isAdmin ?? false) && (
                  <Button
                    variant="outline"
                    className="w-full bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100 hover:border-amber-300"
                  >
                    <Shield className="h-4 w-4 mr-2 text-amber-500" />
                    <span className="mr-2 group-hover:translate-x-1 transition-transform duration-300">
                      Moderator Dashboard
                    </span>
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                  </Button>
                )}

                {(user.isAdmin ?? false) && (
                  <Button
                    variant="outline"
                    className="w-full bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100 hover:border-indigo-300 group"
                  >
                    <Crown className="h-4 w-4 mr-2 text-indigo-500" />
                    <span className="mr-2 group-hover:translate-x-1 transition-transform duration-300">
                      Admin Dashboard
                    </span>
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Moderator badge has been integrated into the user stats card */}

      {/* Moderator applications review for admins */}
      {(user.isAdmin ?? false) && (
        <div className="mt-8">
          <ModeratorApplicationsReview />
        </div>
      )}

      {/* Moderator application dialog */}
      <ModeratorApplicationDialog
        isOpen={isModeratorDialogOpen}
        onClose={() => setIsModeratorDialogOpen(false)}
        onSuccess={() => setModeratorApplicationStatus("pending")}
      />

      {/* User Content Section */}
      <div className="mt-8">
        <Tabs defaultValue="my-creations" className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-primary" />
              Your Content
            </h2>
            <TabsList className="h-auto grid grid-cols-4 md:flex gap-1 bg-slate-100 p-1 rounded-lg">
              <TabsTrigger value="my-creations" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm transition">
                <Folder className="h-5 w-5 mr-2 text-primary" strokeWidth={1.5} />
                <span className="hidden md:inline">Creations</span>
                <span className="md:hidden">Creations</span>
              </TabsTrigger>
              <TabsTrigger value="my-thumbs-up" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm transition">
                <ThumbsUp className="h-5 w-5 mr-2 text-primary" strokeWidth={1.5} />
                <span className="hidden md:inline">Likes</span>
                <span className="md:hidden">Likes</span>
              </TabsTrigger>
              <TabsTrigger value="my-comments" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm transition">
                <MessageSquare className="h-5 w-5 mr-2 text-primary" strokeWidth={1.5} />
                <span className="hidden md:inline">Comments</span>
                <span className="md:hidden">Comments</span>
              </TabsTrigger>
            </TabsList>
          </div>

       
            {/* My Creations */}
            <TabsContent value="my-creations" className="mt-0">
              {creations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="bg-primary/10 rounded-full p-5 mb-4">
                    <Folder className="h-10 w-10 text-primary" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl font-medium mb-2">No creations found</h3>
                  <p className="text-muted-foreground max-w-md">

                    You haven&apos;t created any content yet. Get started by exploring models and creating your first project!

                  </p>
                  <Button className="mt-6 hover:scale-105 transition-transform" onClick={() => router.push('/creations/upload')}>Create New Project</Button>
                </div>
              ) : (
                <div className="mt-6">
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {creations.map((creation) => (
                      <GalleryCard
                        key={creation.creationID}
                        id={creation.creationID}
                        title={creation.title || "Untitled Creation"}
                        summary={creation.summary || "No description"}
                        url={`/creations/${creation.creationID}`}
                        image={creation.imageUrl || "/placeholder-creation.png"}
                      />
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>


            {/* My Thumbs Up */}
            <TabsContent value="my-thumbs-up" className="mt-0">
              {likedCreations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="bg-primary/10 rounded-full p-5 mb-4">
                    <ThumbsUp className="h-10 w-10 text-primary" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl font-medium mb-2">No liked creations yet</h3>
                  <p className="text-muted-foreground max-w-md">
                    {likedText}
                  </p>
                  <Button className="mt-6 hover:scale-105 transition-transform" onClick={() => router.push('/creations')}>Explore Creations</Button>

                </div>
              ) : (
                <div className="mt-6">
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {likedCreations.map((creation) => (
                      <GalleryCard
                        key={creation.creationID}
                        id={creation.creationID}
                        title={creation.title || "Untitled Creation"}
                        summary={creation.summary || "No description"}
                        url={`/creations/${creation.creationID}`}
                        image={creation.imageUrl || "/placeholder-creation.png"}
                      />
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Custom Tab 1 */}
            <TabsContent value="custom-tab-1" className="mt-0">
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="bg-primary/10 rounded-full p-5 mb-4">
                  <Square className="h-10 w-10 text-primary" strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-medium mb-2">Custom Tab 1</h3>
                <p className="text-muted-foreground max-w-md">
                  This is a placeholder for additional functionality that will be coming soon!
                </p>
              </div>

            ) : (
              <div className="mt-6">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {likedCreations.map((creation) => (
                    <GalleryCard
                      key={creation.creationID}
                      id={creation.creationID}
                      title={creation.title || "Untitled Creation"}
                      summary={creation.summary || "No description"}
                      url={`/creations/${creation.slug || creation.creationID}`}
                      image={creation.imageUrl || "/placeholder-creation.png"}
                    />
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* My Comments */}
          <TabsContent value="my-comments" className="mt-0">
            {userComments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="bg-primary/10 rounded-full p-5 mb-4">
                  <MessageSquare className="h-10 w-10 text-primary" strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-medium mb-2">No comments yet</h3>
                <p className="text-muted-foreground max-w-md">
                  You haven&apos;t commented on any creations yet. Engage with the community by sharing your thoughts!
                </p>
                <Button className="mt-6 hover:scale-105 transition-transform" onClick={() => router.push('/creations')}>
                  Explore Creations
                </Button>
              </div>
            ) : (
              <div className="mt-6">
                <div className="grid gap-4 divide-y">
                  {userComments.map((comment) => (
                    <div key={comment.id} className="pt-4">
                      <Link href={`/creations/${comment.creationSlug || comment.creationId}`} className="group">
                        <h3 className="text-lg font-medium group-hover:text-primary transition-colors">
                          {comment.creationTitle || `Creation #${comment.creationId}`}
                        </h3>
                        <p className="mt-2 text-muted-foreground">{comment.content}</p>
                        <div className="mt-2 text-xs text-muted-foreground">
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

    </div>
  );
}