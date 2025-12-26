import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Video } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { X, Loader2, AlertTriangle } from 'lucide-react';

interface VideoPlayerProps {
  video: Video;
  onClose: () => void;
}

export function VideoPlayer({ video, onClose }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const getVideoUrl = async () => {
      try {
        const { data, error } = await supabase.storage
          .from('videos')
          .createSignedUrl(video.storage_path, 3600); // 1 hour expiry

        if (error) throw error;
        setVideoUrl(data.signedUrl);
      } catch (err) {
        console.error('Error getting video URL:', err);
        setError('Failed to load video');
      } finally {
        setIsLoading(false);
      }
    };

    getVideoUrl();
  }, [video.storage_path]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-xl animate-fade-in">
      <div className="absolute inset-0" onClick={onClose} />
      
      <div className="relative z-10 w-full max-w-5xl mx-4">
        <div className="glass-elevated p-2 rounded-2xl">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div>
              <h3 className="font-semibold text-foreground">{video.original_filename}</h3>
              <div className="flex items-center gap-2 mt-1">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full border ${
                  video.sensitivity === 'safe' ? 'status-safe' : 'status-flagged'
                }`}>
                  {video.sensitivity === 'safe' ? '✓ Safe' : '⚠ Flagged'}
                </span>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Video */}
          <div className="aspect-video bg-black rounded-lg overflow-hidden">
            {isLoading ? (
              <div className="h-full flex items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
              </div>
            ) : error ? (
              <div className="h-full flex flex-col items-center justify-center text-destructive">
                <AlertTriangle className="h-12 w-12 mb-2" />
                <p>{error}</p>
              </div>
            ) : videoUrl ? (
              <video
                ref={videoRef}
                src={videoUrl}
                controls
                autoPlay
                className="w-full h-full"
              >
                Your browser does not support the video tag.
              </video>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
