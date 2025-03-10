"use client";

import { useEffect, useRef, useState } from "react";
import { type Model, type MinimisUser, type ModelCreation, type ModelCreationComments, type CreationFile, type License } from "@prisma/client";
import { cn } from "@/lib/utils";
import { ImageCarousel } from "@/components/ImageCarousel";
import { CreationHeader } from "@/components/CreationHeader";
import { CreationSidebar } from "@/components/CreationSidebar";
import { CreationEngagement } from "@/components/CreationEngagement";
import { CreationComments } from "@/components/CreationComments";
import { RichTextContent } from "@/components/RichTextContent";

import { useRouter } from "next/navigation"; 

interface CreationContentProps {
  creation: ModelCreation & {
    comments: ModelCreationComments[];
    files: CreationFile[];
    model: Model;
    user: MinimisUser;
  },
  upvotes: number;
  isLiked: boolean;
}

export function CreationContent({ creation, upvotes, isLiked }: CreationContentProps){
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const sectionRefs = useRef<Record<string, HTMLElement>>({});

  useEffect(() => {
    const sections = Object.keys(sectionRefs.current);

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, {
      root: null,
      rootMargin: "0px",
      threshold: 1,
    });

    sections.forEach((sectionId) => {
      const element = sectionRefs.current[sectionId];
      if (element) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, []);

  const addSectionRef = (id: string, ref: HTMLElement | null) => {
    if (ref) {
      sectionRefs.current[id] = ref;
    }
  };

  //add like functionality
  const [currentUpvotes, setCurrentUpvotes] = useState(upvotes);
  const [liked, setLiked] = useState(isLiked);
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const getUser = async () => {
    try {
      const response = await fetch('/api/user');
      if (!response.ok) {
        throw new Error('Failed to fetch user data');
      }
      const userData = await response.json();
      console.log("Current user data:", userData);
      return userData;
    } catch (error) {
      console.error("Error fetching user:", error);
      return null;
    }
  }

  const handleLike = async () => {
    if (loading) return;
    setLoading(true);
    try {
      // Get current user
      const currentUser = await getUser();
      console.log("Current user for like:", currentUser);

      // If no user is logged in, redirect to login
      if (!currentUser || !currentUser.user) {
        console.log("No user found, redirecting to login");
        router.push('/login');
        return;
      }

      const userID = currentUser.user.userID;
      console.log("User ID for like:", userID);
      console.log("Creation ID for like:", creation.creationID);

      // Send like request
      const likesResponse = await fetch(`/api/creations/${creation.creationID}/main-likes`, { 
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          creationID: creation.creationID,
          userID: userID,
          liked: !liked
        }),
      });

      console.log("Like response status:", likesResponse.status);

      if (!likesResponse.ok) {
        const errorText = await likesResponse.text();
        console.error("Server error response:", errorText);
        throw new Error("Failed to toggle like: " + errorText);
      }

      const data = await likesResponse.json();
      console.log("Like response data:", data);
      
      // Update UI
      setCurrentUpvotes(data.count);
      setLiked(data.isLiked);

    } catch (error) {
      console.error("Failed to like creation:", error);
      // Don't redirect, just show an error message in the console
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="relative mt-12 grid max-w-screen-xl gap-14 lg:mt-14 lg:grid lg:grid-cols-12 lg:gap-6">
      {/* Main Content Column */}
      <div className="order-2 lg:order-none lg:col-span-8">
        <CreationHeader
          title={creation.title}
          modelName={creation.model.title}
          modelSlug={creation.model.slug}
          creatorName={creation.user.username}
          timePosted={creation.timePosted}
        />

        <ImageCarousel />

        <CreationEngagement
          upvotes={currentUpvotes}
          //downvotes={creation.numberOfDownvote}
          commentsCount={creation.comments.length}
          downloadsCount={creation.downloads}
          onLike={() => {
            // Implement like functionality
            handleLike();
          }}
          onShare={() => {
            // Implement share functionality
          }}
          onDownload={() => {
            // Implement download functionality
          }}
        />

        {/* Description Section */}
        <section
          id="description"
          ref={(ref) => addSectionRef("description", ref)}
          className="prose my-8 max-w-none"
        >
          <h2 className="text-3xl font-bold">Description</h2>
          <RichTextContent content={creation.description} />
        </section>

        {/* Files Section */}
        {/* <section
          id="files"
          ref={(ref) => addSectionRef("files", ref)}
          className="prose mb-8"
        >
          <h2 className="text-3xl font-bold">Files</h2> */}
          {/* Files list will go here */}
        {/* </section> */}

        {/* Comments Section */}
        <section
          id="comments"
          ref={(ref) => addSectionRef("comments", ref)}
          className="prose mb-8"
        >
          <CreationComments
            comments={creation.comments}
            creationId={creation.creationID}
          />
        </section>
      </div>

      {/* Sidebar Column */}
      <CreationSidebar
        activeSection={activeSection}
        license={creation.license}
      />
    </div>
  );
}
