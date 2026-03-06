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

export interface Festival {
  id: string;
  name: string;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  location: string | null;
  created_at: string;
}

export interface FestivalFilm {
  festival_id: string;
  film_id: string;
  order_index: number;
}
