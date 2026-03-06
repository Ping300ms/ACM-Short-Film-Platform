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

export interface Festival {
  id: string;
  name: string;
  tagline: string | null;
  description: string | null;
  accent_color: string;
  is_active: boolean;
  created_at: string;
}

export interface FestivalFilm {
  festival_id: string;
  film_id: string;
  order_index: number;
}
