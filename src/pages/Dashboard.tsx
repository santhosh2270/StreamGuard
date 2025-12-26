import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useVideos } from '@/hooks/useVideos';
import { VideoUploader } from '@/components/VideoUploader';
import { VideoCard } from '@/components/VideoCard';
import { VideoPlayer } from '@/components/VideoPlayer';
import { Button } from '@/components/ui/button';
import { Video as VideoType } from '@/lib/types';
import { Video, LogOut, Upload, Film, Loader2 } from 'lucide-react';

export default function Dashboard() {
  const { user, profile, signOut, canUpload } = useAuth();
  const { videos, isLoading, deleteVideo } = useVideos();
  const [selectedVideo, setSelectedVideo] = useState<VideoType | null>(null);
  const navigate = useNavigate();

  // ✅ FIX: Redirect handled safely in useEffect
  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  // ✅ Prevent rendering until auth state is ready
  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* ================= Header ================= */}
      <header className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
              <Video className="h-5 w-5 text-primary" />
            </div>
            <span className="text-xl font-bold text-foreground">
              VideoStream
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:block">
              {profile?.full_name || user.email}
            </span>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline ml-2">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      {/* ================= Main ================= */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* ===== Sidebar ===== */}
          <div className="lg:col-span-1 space-y-6">
            {canUpload() ? (
              <VideoUploader />
            ) : (
              <div className="glass-card p-6 text-center">
                <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  You don&apos;t have permission to upload videos.
                </p>
              </div>
            )}

            {/* Stats */}
            <div className="glass-card p-6 space-y-4">
              <h3 className="font-semibold text-foreground">Your Videos</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-secondary/50 rounded-lg">
                  <p className="text-2xl font-bold text-foreground">
                    {videos.length}
                  </p>
                  <p className="text-xs text-muted-foreground">Total</p>
                </div>
                <div className="text-center p-4 bg-success/10 rounded-lg">
                  <p className="text-2xl font-bold text-success">
                    {videos.filter(v => v.status === 'completed').length}
                  </p>
                  <p className="text-xs text-muted-foreground">Completed</p>
                </div>
              </div>
            </div>
          </div>

          {/* ===== Video Grid ===== */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">
                My Videos
              </h2>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : videos.length === 0 ? (
              <div className="glass-card p-12 text-center">
                <Film className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">
                  No videos yet
                </h3>
                <p className="text-muted-foreground">
                  Upload your first video to get started
                </p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {videos.map(video => (
                  <VideoCard
                    key={video.id}
                    video={video}
                    onPlay={setSelectedVideo}
                    onDelete={deleteVideo}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ================= Video Player ================= */}
      {selectedVideo && (
        <VideoPlayer
          video={selectedVideo}
          onClose={() => setSelectedVideo(null)}
        />
      )}
    </div>
  );
}
