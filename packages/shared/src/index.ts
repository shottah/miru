// Shared types and utilities for Miru

export interface Anime {
  id: string;
  title: string;
  titleJapanese?: string;
  synopsis?: string;
  episodes?: number;
  status: AnimeStatus;
  imageUrl?: string;
}

export type AnimeStatus = "airing" | "finished" | "upcoming";

export interface WatchlistEntry {
  animeId: string;
  userId: string;
  status: WatchStatus;
  episodesWatched: number;
  rating?: number;
  startedAt?: Date;
  completedAt?: Date;
}

export type WatchStatus =
  | "watching"
  | "completed"
  | "on_hold"
  | "dropped"
  | "plan_to_watch";
