import { youtubeEmbed } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

/** A video under a news item or a project: an uploaded file plays here, a YouTube (or similar) link is embedded. */
export function VideoBlock({
  file,
  url,
  poster,
  title,
  className,
}: {
  file?: string | null;
  url?: string | null;
  poster?: string | null;
  title: string;
  className?: string;
}) {
  const embed = !file && url ? youtubeEmbed(url) : null;
  if (!file && !embed) return null;
  return (
    <Reveal className={cn("overflow-hidden rounded-[1.8rem] border border-ivory/10 bg-black", className)}>
      {file ? (
        <video src={file} poster={poster ?? undefined} controls preload="metadata" playsInline className="aspect-video w-full bg-black" />
      ) : (
        <iframe
          src={embed!}
          title={title}
          className="aspect-video w-full"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      )}
    </Reveal>
  );
}
