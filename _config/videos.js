// Turn ordinary YouTube video links into player URLs; direct video files return null.
const youtubeEmbedUrl = (value) => {
  if (!value) return null;
  const url = new URL(value);
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Video URLs must use HTTP or HTTPS.");
  }

  const host = url.hostname.replace(/^www\./, "");
  let id;
  if (host === "youtu.be") {
    id = url.pathname.split("/")[1];
  } else if (["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(host)) {
    id = url.pathname === "/watch"
      ? url.searchParams.get("v")
      : url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)\/?$/)?.[1];
  } else {
    return null;
  }

  if (!/^[\w-]{11}$/.test(id ?? "")) {
    throw new Error("Use a YouTube video link with a valid video ID.");
  }
  const embed = new URL(`https://www.youtube.com/embed/${id}`);
  embed.searchParams.set("playsinline", "1");

  // YouTube share links can include timestamps such as t=90 or t=1m30s.
  const start = url.searchParams.get("start") || url.searchParams.get("t");
  const time = start?.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  const seconds = /^\d+$/.test(start ?? "") ? Number(start)
    : time ? Number(time[1] || 0) * 3600 + Number(time[2] || 0) * 60 + Number(time[3] || 0) : 0;
  if (seconds > 0) embed.searchParams.set("start", String(seconds));
  return embed.href;
};

module.exports = { youtubeEmbedUrl };
