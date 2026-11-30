"use client";

import { useId, useState } from "react";
import { CheckCircleIcon, FilmStripIcon } from "@phosphor-icons/react";
import { MAX_VIDEO_BYTES, looksLikeVideo } from "@/lib/site/videos/schema";

export const megabytes = (bytes: number) => `${Math.max(0.1, bytes / 1024 / 1024).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`;

/** What is wrong with a chosen file, said as what to do instead. Null when it can be sent. */
export function problemWith(file: File): string | null {
  if (!looksLikeVideo(file.name, file.type)) return "Choose a video file, such as one from your phone's camera.";
  if (file.size > MAX_VIDEO_BYTES) return `Choose a video under ${megabytes(MAX_VIDEO_BYTES)}. A shorter clip will fit.`;
  return null;
}

type Props = { file: File | null; onChoose: (file: File | null) => void; error: string | null };

function Chosen({ file }: { file: File }) {
  return (
    <>
      <CheckCircleIcon size={28} weight="fill" className="text-person" aria-hidden />
      <span className="min-w-0">
        <span className="block truncate font-medium text-text-primary">{file.name}</span>
        <span className="block text-sm text-text-secondary">{megabytes(file.size)}. Choose again to change it.</span>
      </span>
    </>
  );
}

function Empty() {
  return (
    <>
      <FilmStripIcon size={28} weight="duotone" className="text-frame" aria-hidden />
      <span>
        <span className="block font-medium text-text-primary">Choose your video</span>
        <span className="block text-sm text-text-secondary">Or drop it here. Up to {megabytes(MAX_VIDEO_BYTES)}.</span>
      </span>
    </>
  );
}

/**
 * A large target for the file. The native input stays in the label, so a tap,
 * the keyboard and a screen reader all reach it; dropping a file works too.
 */
export function VideoPicker({ file, onChoose, error }: Props) {
  const id = useId();
  const [over, setOver] = useState(false);
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          onChoose(event.dataTransfer.files[0] ?? null);
        }}
        className={`flex min-h-20 cursor-pointer items-center gap-4 rounded-control px-4 py-3 shadow-[inset_0_0_0_1px_var(--color-field-border)] transition-colors duration-150 focus-within:shadow-[inset_0_0_0_2px_var(--color-paper-600)] ${
          over ? "bg-person-soft" : "bg-bg-sunken hover:bg-bg-hover"
        }`}
      >
        {file ? <Chosen file={file} /> : <Empty />}
        <input
          id={id}
          type="file"
          accept="video/*"
          required
          className="sr-only"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChoose(event.target.files?.[0] ?? null)}
        />
      </label>
      {error ? (
        <p id={`${id}-error`} className="text-sm text-clay-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
