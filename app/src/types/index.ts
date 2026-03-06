export interface Film {
  id: string;
  title: string;
  youtube_url: string;
  tags: string[];
  description: string | null;
  director: string | null;
  year: number | null;
  created_at: string;
}

export interface NewFilm {
  title: string;
  youtube_url: string;
  tags: string[];
  description: string;
  director: string;
  year: number | null;
}
