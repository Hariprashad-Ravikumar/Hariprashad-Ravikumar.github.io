/**
 * Muted, looping, inline YouTube embed used as a project demo.
 *
 * Autoplay needs mute=1 and playsinline=1 on iPhone and Android. Where a
 * browser still refuses autoplay (iOS Low Power Mode, some in-app WebViews),
 * YouTube shows its own thumbnail and play button, so the box never sits
 * empty. loop=1 only works when playlist names the same video.
 * loading="lazy" keeps the player off the network until it nears the screen.
 */
export default function YouTubeLoop({
  id,
  title,
  className = "",
}: {
  id: string;
  title: string;
  className?: string;
}) {
  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    loop: "1",
    playlist: id,
    playsinline: "1",
    controls: "0",
    rel: "0",
    modestbranding: "1",
    iv_load_policy: "3",
    disablekb: "1",
  });
  return (
    <div className={`relative aspect-video w-full overflow-hidden bg-black ${className}`}>
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`}
        title={title}
        loading="lazy"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  );
}
