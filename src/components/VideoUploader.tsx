import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Upload, File, X, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import type { UploadProgress } from '@/lib/types';

const ACCEPTED_TYPES = {
  'video/mp4': ['.mp4'],
  'video/webm': ['.webm'],
  'video/x-matroska': ['.mkv'],
};

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB

export function VideoUploader() {
  const [uploadProgress, setUploadProgress] = useState<UploadProgress>({
    progress: 0,
    status: 'idle',
    message: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      if (file.size > MAX_FILE_SIZE) {
        toast({
          title: 'File too large',
          description: 'Maximum file size is 500MB',
          variant: 'destructive',
        });
        return;
      }
      setSelectedFile(file);
      setUploadProgress({ progress: 0, status: 'idle', message: '' });
    }
  }, [toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxFiles: 1,
    disabled:
      uploadProgress.status === 'uploading' ||
      uploadProgress.status === 'processing',
  });

  const handleUpload = async () => {
    if (!selectedFile || !user) return;

    setUploadProgress({
      progress: 0,
      status: 'uploading',
      message: 'Uploading video...',
    });

    try {
      /* ========== STORAGE UPLOAD ========== */
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const storagePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('videos')
        .upload(storagePath, selectedFile, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      setUploadProgress({
        progress: 50,
        status: 'uploading',
        message: 'Saving metadata...',
      });

      /* ========== DB INSERT ========== */
      const { data: videoData, error: dbError } = await supabase
        .from('videos')
        .insert({
          owner_id: user.id, 
          filename: fileName,
          original_filename: selectedFile.name,
          file_size: selectedFile.size,
          mime_type: selectedFile.type,
          storage_path: storagePath,
          status: 'pending',
          sensitivity: 'pending',
          processing_progress: 0,
        })
        .select()
        .single();

      if (dbError) throw dbError;

      setUploadProgress({
        progress: 75,
        status: 'processing',
        message: 'Starting processing...',
      });

      /* ========== EDGE FUNCTION (FIXED) ========== */
      const { error: processError } = await supabase.functions.invoke(
        'process-video',
        {
          body: { videoId: videoData.id },
        }
      );

      if (processError) {
        console.error('Processing trigger error:', processError);
      }

      setUploadProgress({
        progress: 100,
        status: 'complete',
        message: 'Upload complete!',
      });

      toast({
        title: 'Upload successful',
        description: 'Your video is now being processed',
      });

      setTimeout(() => {
        setSelectedFile(null);
        setUploadProgress({ progress: 0, status: 'idle', message: '' });
      }, 2000);

    } catch (error) {
      console.error('Upload error:', error);
      setUploadProgress({
        progress: 0,
        status: 'error',
        message: 'Upload failed',
      });
      toast({
        title: 'Upload failed',
        description:
          error instanceof Error ? error.message : 'An error occurred',
        variant: 'destructive',
      });
    }
  };

  const cancelUpload = () => {
    setSelectedFile(null);
    setUploadProgress({ progress: 0, status: 'idle', message: '' });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const isUploading =
    uploadProgress.status === 'uploading' ||
    uploadProgress.status === 'processing';

  return (
    <div className="glass-card p-6 space-y-4">
      <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
        <Upload className="h-5 w-5 text-primary" />
        Upload Video
      </h3>

      {!selectedFile ? (
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
            transition-all duration-200
            ${
              isDragActive
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50 hover:bg-card/50'
            }
          `}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-3">
            <div className="p-4 bg-primary/10 rounded-full">
              <Upload className="h-8 w-8 text-primary" />
            </div>
            <div>
              <p className="text-foreground font-medium">
                {isDragActive ? 'Drop your video here' : 'Drag & drop a video'}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                or click to browse • MP4, WebM, MKV up to 500MB
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-secondary/50 rounded-lg">
            <div className="p-3 bg-primary/10 rounded-lg">
              <File className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground truncate">
                {selectedFile.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>
            {uploadProgress.status === 'idle' && (
              <Button
                variant="ghost"
                size="icon"
                onClick={cancelUpload}
                className="text-muted-foreground hover:text-destructive"
              >
                <X className="h-5 w-5" />
              </Button>
            )}
          </div>

          {uploadProgress.status !== 'idle' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  {uploadProgress.status === 'complete' ? (
                    <CheckCircle className="h-4 w-4 text-success" />
                  ) : uploadProgress.status === 'error' ? (
                    <AlertCircle className="h-4 w-4 text-destructive" />
                  ) : (
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  )}
                  {uploadProgress.message}
                </span>
                <span className="font-mono text-foreground">
                  {uploadProgress.progress}%
                </span>
              </div>
              <Progress value={uploadProgress.progress} />
            </div>
          )}

          {uploadProgress.status === 'idle' && (
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={cancelUpload}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                variant="glow"
                onClick={handleUpload}
                className="flex-1"
              >
                <Upload className="h-4 w-4" />
                Upload
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
