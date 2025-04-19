"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { MinimisUser as PrismaMinimisUser } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GalleryCard } from "@/components/GalleryCard";
import { EditProfileForm } from "@/components/edit-profile-form";
import { ModeratorApplicationDialog } from "@/components/ModeratorApplicationDialog";
import { ModeratorApplicationsReview } from "@/components/ModeratorApplicationsReview";
import { ThumbsUp, Folder, MessageSquare, SquareDashed, User, PenSquare, ChevronRight, Award, BookOpen, Shield, Crown, Flag } from "lucide-react";
import AvatarGenerator from "@/components/AvatarGenerator";
import { UserCommentsList } from "@/components/UserCommentsList";
import ModeratorReportList from "@/components/ModeratorReportList";

// Extended MinimisUser type to include isAdmin
interface MinimisUser extends PrismaMinimisUser {
  isAdmin: boolean;
}

// Define interface for content data (both creations and models)
interface ContentData {
  creationID: number;
  id?: number; // Adding id property for compatibility with model data
  slug?: string;
  title?: string;
  summary?: string;
  description?: string;
  imageUrl?: string;
  type?: 'creation' | 'model'; // To distinguish between models and creations
  url?: string; // URL property for linking
}

// Fix unescaped entities
const avatarDescription = "Pick a fun emoji and color to represent you!";

// Replace unescaped entities in the content
//const upgradeText = `You haven&apos;t created any content yet. Get started by exploring models and creating your first project!`;
//const likedText = "You haven&apos;t liked any creations yet. Explore the community creations to find inspiring projects!";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<MinimisUser | null>(null);
  const [creations, setCreations] = useState<ContentData[]>([]);
  const [likedContent, setLikedContent] = useState<ContentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingAvatar, setIsEditingAvatar] = useState(false);
  const [isModeratorDialogOpen, setIsModeratorDialogOpen] = useState(false);
  const [moderatorApplicationStatus, setModeratorApplicationStatus] = useState<string | null>(null);
  const [refreshLikedContent, setRefreshLikedContent] = useState(0); // Counter to trigger refresh

  // Function to fetch liked content (both models and creations) - wrapped in useCallback to prevent dependency changes
  const fetchLikedContent = useCallback(async () => {
    try {
      // CRITICAL FIX: First check for direct model data in localStorage
      let directModelData = null;
      let likedModelsCache: ContentData[] = [];
      
      try {
        // Check for direct model data in localStorage
        const directModelString = localStorage.getItem('directModelLikeData');
        if (directModelString) {
          directModelData = JSON.parse(directModelString);
        }
        
        // Check for cached liked models array
        const cacheString = localStorage.getItem('likedModelsCache');
        if (cacheString) {
          const parsed = JSON.parse(cacheString);
          if (Array.isArray(parsed)) {
            likedModelsCache = parsed;
          }
        }
        
        // Check if we need to remove any models (for unlikes)
        const removeString = localStorage.getItem('modelToRemove');
        if (removeString) {
          const removeData = JSON.parse(removeString);
          
          // Remove from cache if it exists
          if (likedModelsCache.length > 0) {
            likedModelsCache = likedModelsCache.filter(m => m.id !== removeData.id && m.creationID !== removeData.id);
            localStorage.setItem('likedModelsCache', JSON.stringify(likedModelsCache));
          }
          
          // Clear the remove marker
          localStorage.removeItem('modelToRemove');
        }
      } catch (e) {
        console.error('Error reading from localStorage:', e);
      }
      
      // Generate a timestamp for cache busting
      const timestamp = Date.now();
      
      // Use the new API endpoint that uses user ID from the cookie
      const response = await fetch(`/api/user/liked?_=${timestamp}`, {
        // Add cache-busting headers to avoid browser caching
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      });
      const data = await response.json();
      if (response.ok && data.creations) {
        // Ensure we have all required fields
        const formattedContent = data.creations.map((content: ContentData) => {
          
          const formatted = {
            creationID: typeof content.creationID === 'string' ? parseInt(content.creationID) : content.creationID,
            title: content.title || "Untitled Content",
            slug: content.slug,
            summary: content.summary || content.description?.substring(0, 100) || "No description",
            imageUrl: content.imageUrl || "/gallery-placeholder.svg",
            type: content.type || 'creation', // Default to creation if type not specified
            url: content.url || (content.type === 'model' ? `/models/${content.slug}` : `/creations/${content.slug}`)
          };
          
          
          return formatted;
        });
        // CRITICAL FIX: Merge API results with localStorage data
        let finalContent = [...formattedContent];
        
        // Add direct model if we have one and it's not already in the list
        if (directModelData) {
          const exists = finalContent.some(item => 
            (item.creationID === directModelData.id || 
             item.creationID === directModelData.creationID)
          );
          
          if (!exists) {
            finalContent.unshift(directModelData); // Add to beginning
          } else {
          }
        }
        
        // Also check the likedModelsCache for any additional models
        if (likedModelsCache.length > 0) {
          for (const cachedModel of likedModelsCache) {
            const exists = finalContent.some(item => 
              (item.creationID === cachedModel.id || 
               item.creationID === cachedModel.creationID)
            );
            
            if (!exists) {
              finalContent.push(cachedModel);
            }
          }
        }
        
        // Remove duplicates
        finalContent = finalContent.filter((item, index, self) => 
          index === self.findIndex(t => t.creationID === item.creationID)
        );
        
        setLikedContent(finalContent);
      } else {
        console.error("Failed to fetch liked content:", data.error);
        
        // If API fails but we have localStorage data, use that
        if (directModelData || likedModelsCache.length > 0) {
          const contentFromCache: ContentData[] = [];
          
          if (directModelData) {
            contentFromCache.push(directModelData);
          }
          
          if (likedModelsCache.length > 0) {
            // Add all cached models that aren't already included
            for (const model of likedModelsCache) {
              if (!contentFromCache.some(item => item.creationID === model.creationID)) {
                contentFromCache.push(model);
              }
            }
          }
          
          setLikedContent(contentFromCache);
        } else {
          setLikedContent([]);
        }
      }
    } catch (error) {
      console.error("Error fetching liked content:", error);
      setLikedContent([]);
    }
  }, []);  // Empty dependency array since this function doesn't depend on props or state

  // Function to fetch user creations - wrapped in useCallback to prevent dependency changes
  const fetchUserCreations = useCallback(async () => {
    try {
      // Use the new API endpoint that uses user ID from the cookie
      const response = await fetch("/api/user/creations");
      const data = await response.json();
      if (response.ok && data.creations) {
        // Ensure we have all required fields
        const formattedCreations = data.creations.map((creation: ContentData) => {
          console.log("Raw creation data:", creation);
          return {
            creationID: typeof creation.creationID === 'string' ? parseInt(creation.creationID) : creation.creationID,
            id: creation.creationID, // Add id property for compatibility
            slug: creation.slug,
            title: creation.title || "Untitled Creation",
            summary: creation.summary || creation.description?.substring(0, 100) || "No description",
            imageUrl: creation.imageUrl || "/gallery-placeholder.svg",
            type: 'creation', // Mark as creation type
            url: `/creations/${creation.slug}` // Add URL property for consistent access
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
  }, []); // Empty dependency array since this function doesn't depend on props or state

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
          fetchLikedContent();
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

    fetchUserData();
    checkModeratorApplicationStatus();
  }, [fetchUserCreations, fetchLikedContent]);

  // This effect is used to refresh liked content when we increment refreshLikedContent
  useEffect(() => {
    if (user) {
      fetchLikedContent();
    }
  }, [refreshLikedContent, user, fetchLikedContent]);
  
  // Add a special effect just for model likes
  useEffect(() => {
    if (!user) return;
    
    // Function to check localStorage for model like updates
    const checkModelLikes = () => {
      const modelLikeUpdate = window.localStorage.getItem('modelLikeUpdate');
      const modelLikeDetails = window.localStorage.getItem('lastModelLikeDetails');
      const modelLikeRetried = window.localStorage.getItem('modelLikeRetried');
      
      if (modelLikeUpdate || modelLikeDetails || modelLikeRetried) {
        
        if (modelLikeDetails) {
          try {
            // Parse but don't need to use the details directly
            JSON.parse(modelLikeDetails);
          } catch (e) {
            console.error(`Error parsing model like details:`, e);
          }
        }
        
        // Use a longer timeout for model likes to ensure DB consistency
        setTimeout(() => {
          fetchLikedContent();
          // Force counter increment to ensure UI updates
          setRefreshLikedContent(prev => prev + 1);
        }, 1000);
      }
    };
    
    // Check on mount
    checkModelLikes();
    
    // Check every 2 seconds (polling approach as backup)
    const interval = setInterval(checkModelLikes, 2000);
    
    return () => clearInterval(interval);
  }, [user, fetchLikedContent, setRefreshLikedContent]);
  
  // Set up event listener for like updates
  useEffect(() => {
    // Handler for direct like update events
    const handleLikeUpdate = (event: Event) => {
      const customEvent = event as CustomEvent;
      console.log("Like update event detected:", customEvent.detail);
      console.log("Refreshing liked content via likeUpdate event...");
      
      // For model likes specifically, increase delay to ensure DB consistency
      if (customEvent.detail?.contentType === 'model') {
        console.log('Model like update detected in event, using longer delay');
        setTimeout(() => {
          console.log('Executing delayed fetch for model like');
          fetchLikedContent();
          // Force increment counter to trigger re-render
          setRefreshLikedContent(prev => prev + 1);
        }, 800);
      } else {
        fetchLikedContent();
      }
    };

    // Handler for force refresh events (new event type)
    const handleForceRefresh = (event: Event) => {
      const customEvent = event as CustomEvent;
      console.log("Force content refresh event detected:", customEvent.detail);
      console.log("Refreshing liked content via forceContentRefresh event...");
      fetchLikedContent();
      // Force increment counter to trigger re-render
      setRefreshLikedContent(prev => prev + 1);
    };

    // Listen for localStorage changes as a backup mechanism
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'lastLikeUpdate' || event.key === 'modelLikeUpdate') {
        console.log(`Like update detected via localStorage (${event.key}), refreshing content...`);
        
        // For model likes specifically, add a larger delay to ensure 
        // the database has been updated before fetching
        if (event.key === 'modelLikeUpdate') {
          console.log('Model like update detected, using longer delayed refresh');
          setTimeout(() => {
            console.log('Executing delayed fetch for model like');
            fetchLikedContent();
            // Force increment counter to trigger re-render
            setRefreshLikedContent(prev => prev + 1);
          }, 800);
        } else {
          fetchLikedContent();
        }
      }
    };

    // Check localStorage for recent updates when component mounts
    const checkLocalStorageUpdates = () => {
      const lastUpdate = window.localStorage.getItem('lastLikeUpdate');
      const lastModelUpdate = window.localStorage.getItem('modelLikeUpdate');
      const lastModelLikedData = window.localStorage.getItem('lastModelLiked');
      
      if (lastUpdate || lastModelUpdate) {
        console.log("Found recent like updates in localStorage, refreshing content...");
        
        // Log model-specific data if available
        if (lastModelLikedData) {
          try {
            const modelLikeInfo = JSON.parse(lastModelLikedData);
            console.log("Most recent model like info:", modelLikeInfo);
          } catch (e) {
            console.error("Error parsing model like data:", e);
          }
        }
        
        fetchLikedContent();
        // Force increment counter to trigger re-render if model update found
        if (lastModelUpdate) {
          setRefreshLikedContent(prev => prev + 1);
        }
      }
    };

    // Add event listeners
    window.addEventListener('likeUpdate', handleLikeUpdate);
    window.addEventListener('forceContentRefresh', handleForceRefresh);
    window.addEventListener('storage', handleStorageChange);
    
    // Check for updates and force an immediate refresh when component mounts
    checkLocalStorageUpdates();
    fetchLikedContent();
    
    // Clean up event listeners
    return () => {
      window.removeEventListener('likeUpdate', handleLikeUpdate);
      window.removeEventListener('forceContentRefresh', handleForceRefresh);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [fetchLikedContent, setRefreshLikedContent]);
  
  // Force refresh liked content on mount and when tab is visible
  useEffect(() => {
    // Refresh immediately on mount
    if (user) {
      console.log("Profile mounted, fetching liked content");
      fetchLikedContent();
    }
    
    // Set up visibility change handler to refresh when tab becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && user) {
        console.log("Tab became visible, refreshing liked content");
        fetchLikedContent();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user, fetchLikedContent]);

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
                  <span className="text-3xl font-bold text-primary">{likedContent.length}</span>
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

      {/* User Content Section - Only show when not in edit mode */}
      {!isEditing && !isEditingAvatar && (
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
                  <span className="hidden md:inline">My Comments</span>
                  <span className="md:hidden">Comments</span>
                </TabsTrigger>
                {(user.isModerator || (user.isAdmin ?? false)) ? (
                  <TabsTrigger value="moderate" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm transition">
                    <Flag className="h-5 w-5 mr-2 text-primary" strokeWidth={1.5} />
                    <span className="hidden md:inline">Moderate</span>
                    <span className="md:hidden">Moderate</span>
                  </TabsTrigger>
                ) : (
                  <TabsTrigger value="custom-tab-2" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm transition">
                    <SquareDashed className="h-5 w-5 mr-2 text-primary" strokeWidth={1.5} />
                    <span className="hidden md:inline">Custom 2</span>
                    <span className="md:hidden">Custom 2</span>
                  </TabsTrigger>
                )}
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
                    `You haven&apos;t created any content yet. Get started by exploring models and creating your first project!`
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
                        slug={creation.slug}
                        title={creation.title || "Untitled Creation"}
                        summary={creation.summary || "No description"}
                        url={`/creations/${creation.slug}`}
                        image={creation.imageUrl || "/placeholder-creation.png"}
                      />
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* My Thumbs Up */}
            <TabsContent value="my-thumbs-up" className="mt-0">
              {likedContent.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="bg-primary/10 rounded-full p-5 mb-4">
                    <ThumbsUp className="h-10 w-10 text-primary" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl font-medium mb-2">No liked content yet</h3>
                  <p className="text-muted-foreground max-w-md">
                  You haven&apos;t liked any content yet. Explore models and creations to find inspiring projects!
                  </p>
                  <div className="flex gap-3 mt-6">
                    <Button variant="outline" className="hover:scale-105 transition-transform" onClick={() => router.push('/models')}>Explore Models</Button>
                    <Button className="hover:scale-105 transition-transform" onClick={() => router.push('/creations')}>Explore Creations</Button>
                  </div>
                </div>
              ) : (
                <div className="mt-6">
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {likedContent.map((content) => (
                      <GalleryCard
                        key={`${content.type}-${content.creationID}`}
                        id={content.creationID}
                        slug={content.slug}
                        title={content.title || "Untitled Content"}
                        summary={content.summary || "No description"}
                        type={content.type}
                        url={content.url || (content.type === 'model' ? `/models/${content.slug}` : `/creations/${content.slug}`)}
                        image={content.imageUrl || "/placeholder-creation.png"}
                      />
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* My Comments Tab */}
            <TabsContent value="my-comments" className="mt-0">
              <UserCommentsList />
            </TabsContent>

            {/* Moderate Tab (for admins and moderators) */}
            <TabsContent value="moderate" className="mt-0">
              {(user.isModerator || (user.isAdmin ?? false)) ? (
                <ModeratorReportList />
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="bg-primary/10 rounded-full p-5 mb-4">
                    <Flag className="h-10 w-10 text-primary" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl font-medium mb-2">Moderator Access Required</h3>
                  <p className="text-muted-foreground max-w-md">
                    You need to be a moderator or admin to access this section.
                  </p>
                </div>
              )}
            </TabsContent>

            {/* Custom Tab 2 */}
            <TabsContent value="custom-tab-2" className="mt-0">
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="bg-primary/10 rounded-full p-5 mb-4">
                  <SquareDashed className="h-10 w-10 text-primary" strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-medium mb-2">Custom Tab 2</h3>
                <p className="text-muted-foreground max-w-md">
                  This is a placeholder for additional functionality that will be coming soon!
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  );
}
