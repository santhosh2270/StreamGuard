export type VideoStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type SensitivityResult = 'safe' | 'flagged' | 'pending';
export type UserRole = 'viewer' | 'editor' | 'admin';

export interface Video {
  id: string;
  owner_id: string;
  filename: string;
  original_filename: string;
  file_size: number;
  mime_type: string;
  duration_seconds: number | null;
  width: number | null;
  height: number | null;
  storage_path: string;
  status: VideoStatus;
  sensitivity: SensitivityResult;
  processing_progress: number;
  processing_message: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserRoleRecord {
  id: string;
  user_id: string;
  role: UserRole;
  created_at: string;
}

export interface UploadProgress {
  progress: number;
  status: 'idle' | 'uploading' | 'processing' | 'complete' | 'error';
  message: string;
}
