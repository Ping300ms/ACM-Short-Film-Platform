const YT_REGEX =
  /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

export function extractYouTubeId(url: string): string | null {
  const match = url.match(YT_REGEX);
  return match ? match[1] : null;
}

export function getYouTubeThumbnail(url: string): string {
  const id = extractYouTubeId(url);
  // hqdefault is 480×360 and always exists; maxresdefault may be absent
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : '';
}

export function getYouTubeEmbedUrl(url: string): string {
  const id = extractYouTubeId(url);
  return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : '';
}
