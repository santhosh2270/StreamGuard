import { Video } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Play, Trash2, Clock, CheckCircle, AlertTriangle, Loader2, Film } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface VideoCardProps {
  video: Video;
  onPlay: (video: Video) => void;
  onDelete: (videoId: string) => void;
}

export function VideoCard({ video, onPlay, onDelete }: VideoCardProps) {
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getStatusIcon = () => {
    switch (video.status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'processing':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case 'failed':
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusClass = () => {
    switch (video.status) {
      case 'completed':
        return 'status-safe';
      case 'processing':
        return 'status-processing';
      case 'failed':
        return 'status-flagged';
      default:
        return 'status-pending';
    }
  };

  const getSensitivityClass = () => {
    switch (video.sensitivity) {
      case 'safe':
        return 'status-safe';
      case 'flagged':
        return 'status-flagged';
      default:
        return 'status-pending';
    }
  };

  const canPlay = video.status === 'completed';

  return (
    <div className="glass-card p-4 space-y-4 glow-border animate-fade-in">
      {/* Thumbnail placeholder */}
      <div className="relative aspect-video bg-secondary rounded-lg overflow-hidden flex items-center justify-center">
        <Film className="h-12 w-12 text-muted-foreground/50" />
        {canPlay && (
          <button
            onClick={() => onPlay(video)}
            className="absolute inset-0 flex items-center justify-center bg-background/50 opacity-0 hover:opacity-100 transition-opacity"
          >
            <div className="p-4 bg-primary rounded-full">
              <Play className="h-8 w-8 text-primary-foreground" />
            </div>
          </button>
        )}
        {video.status === 'processing' && (
          <div className="absolute inset-x-0 bottom-0 p-2 bg-background/80">
            <Progress value={video.processing_progress} className="h-2" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="space-y-2">
        <h4 className="font-medium text-foreground truncate" title={video.original_filename}>
          {video.original_filename}
        </h4>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{formatFileSize(video.file_size)}</span>
          <span>•</span>
          <span>{formatDistanceToNow(new Date(video.created_at), { addSuffix: true })}</span>
        </div>
      </div>

      {/* Status badges */}
      <div className="flex flex-wrap gap-2">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full border ${getStatusClass()}`}>
          {getStatusIcon()}
          {video.status}
        </span>
        {video.status === 'completed' && (
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full border ${getSensitivityClass()}`}>
            {video.sensitivity === 'safe' ? '✓ Safe' : video.sensitivity === 'flagged' ? '⚠ Flagged' : 'Pending'}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-2">
        <Button
          variant={canPlay ? 'glow' : 'secondary'}
          size="sm"
          className="flex-1"
          disabled={!canPlay}
          onClick={() => onPlay(video)}
        >
          <Play className="h-4 w-4" />
          {canPlay ? 'Play' : 'Processing...'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(video.id)}
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
