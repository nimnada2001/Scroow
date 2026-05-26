export type UserRole = 'listener' | 'creator' | 'admin';

export interface User {
  id: string;
  name: string;
  avatar: string;
  role: UserRole;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number; // in seconds
  url: string; // File Object URL or static web URL
  coverUrl: string; // File Object URL or static image URL
  lyrics?: string;
  uploadedBy?: string; // User ID of the creator
  isApproved: boolean; // For creator uploads
  plays: number;
  rating?: number; // calculated from playlist ratings
  createdAt: string;
}

export interface PlaylistItem {
  id: string;
  trackId: string;
  addedBy: string; // User name
  addedAt: string;
  ratings: Record<string, number>; // userId -> star rating (1-5)
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  isCollaborative: boolean;
  createdBy: string; // User name
  items: PlaylistItem[];
  activityLog: {
    id: string;
    text: string;
    timestamp: string;
  }[];
}

export interface JamRoom {
  id: string;
  name: string;
  code: string;
  hostId: string;
  currentTrackId: string | null;
  isPlaying: boolean;
  progress: number; // in seconds
  queue: {
    id: string;
    trackId: string;
    votes: string[]; // List of userIds who upvoted
    addedBy: string;
  }[];
  members: {
    id: string;
    name: string;
    avatar: string;
    isHost: boolean;
  }[];
  chat: Message[];
}

export interface Message {
  id: string;
  userId: string;
  userName: string;
  avatar: string;
  text: string;
  timestamp: string;
  reaction?: string; // Floating reaction trigger
}
