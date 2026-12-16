// Accepts youtube.com / music.youtube.com playlist links (or a video link carrying a list= param)
export const parseYouTubePlaylistId = (input: string): string | null => {
  try {
    const url = new URL(input.trim());
    const host = url.hostname.replace(/^(www\.|m\.|music\.)/, "");
    if (host !== "youtube.com" && host !== "youtu.be") return null;
    const list = url.searchParams.get("list");
    return list && /^[\w-]{10,64}$/.test(list) ? list : null;
  } catch {
    return null;
  }
};
