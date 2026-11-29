"use client";

import Image from "next/image";
import { useState } from "react";
import { PlayIcon } from "@phosphor-icons/react";
import type { Story } from "@/lib/site/influencer";

const FRAME = "aspect-9/16 w-full rounded-control object-cover outline-1 -outline-offset-1 outline-white/10";

/** The still, with one large control that starts the video in place. */
function Still({ story, onPlay }: { story: Story; onPlay: () => void }) {
  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={`Play the story from ${story.teller}`}
      className="group relative block w-full rounded-control transition-[scale] duration-150 ease-press active:scale-[0.96]"
    >
      <Image src={story.poster} alt="" sizes="(min-width: 1024px) 280px, 45vw" className={FRAME} />
      <span className="absolute inset-0 flex items-center justify-center" aria-hidden>
        <span className="flex size-16 items-center justify-center rounded-full bg-frame/80 text-frame-text backdrop-blur-sm transition-[scale,background-color] duration-300 ease-settle group-hover:scale-110 group-hover:bg-frame">
          <PlayIcon size={26} weight="fill" className="translate-x-0.5" />
        </span>
      </span>
    </button>
  );
}

type CardProps = { story: Story; playing: boolean; onPlay: () => void };

function StoryCard({ story, playing, onPlay }: CardProps) {
  return (
    <li>
      {playing ? (
        <video src={story.video} poster={story.poster.src} controls autoPlay playsInline className={`${FRAME} bg-frame-deep`} />
      ) : (
        <Still story={story} onPlay={onPlay} />
      )}
      <p className="mt-3 text-base font-medium text-frame-text">{story.teller}</p>
    </li>
  );
}

/** One video plays at a time. Starting another puts the first one back to its still. */
export function StoryVideos({ stories }: { stories: Story[] }) {
  const [playing, setPlaying] = useState<string | null>(null);

  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4">
      {stories.map((story) => (
        <StoryCard key={story.id} story={story} playing={playing === story.id} onPlay={() => setPlaying(story.id)} />
      ))}
    </ul>
  );
}
