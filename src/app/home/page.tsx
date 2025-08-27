
"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { VideoFeed } from "@/components/video-feed";
import { getVideoById, getVideos, User } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";
import { getSessionUser } from "@/lib/auth";
import { Film } from "lucide-react";

function HomePageContent() {
  const searchParams = useSearchParams();
  const videoId = searchParams.get('videoId');
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(getSessionUser());
  }, []);

  if (!user) {
    return <HomePageFallback />;
  }
  
  if (user.role === 'creator') {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] text-center p-4">
        <Film className="w-16 h-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold">This Page is for Consumers Only</h2>
        <p className="text-muted-foreground mt-2">As a creator, your focus is on uploading content. Head to the Upload page to share your videos!</p>
      </div>
    );
  }

  let initialVideos;

  if (videoId) {
    const specificVideo = getVideoById(videoId);
    const otherVideos = getVideos(10).filter(v => v.id !== videoId);
    if (specificVideo) {
      initialVideos = [specificVideo, ...otherVideos];
    } else {
      // Fallback if the videoId is invalid
      initialVideos = getVideos(10);
    }
  } else {
    initialVideos = getVideos(10);
  }

  return (
    <div className="h-full w-full">
      <VideoFeed initialVideos={initialVideos} />
    </div>
  );
}

function HomePageFallback() {
    return (
        <div className="relative mx-auto max-w-md h-[calc(100vh-4rem)] overflow-y-auto snap-y snap-mandatory scroll-smooth no-scrollbar">
            <div className="h-full w-full flex-col snap-center flex items-center justify-center p-4">
                <Skeleton className="w-full h-full rounded-xl" />
            </div>
        </div>
    )
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomePageFallback />}>
      <HomePageContent />
    </Suspense>
  );
}
