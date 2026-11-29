"use client";

import Image from "next/image";
import type { CSSProperties, PointerEvent } from "react";
import { preload } from "react-dom";
import sprite from "@/assets/site/polaroids.webp";
import gate from "@/assets/site/hero-gate.jpg";
import { ActionLink } from "@/components/site/ActionLink";
import { HERO } from "@/lib/site/home";
import { GET_INVOLVED, ORGANIZATION } from "@/lib/site/links";
import { PolaroidPile } from "./PolaroidPile";

const depth = (pixels: number) => ({ "--depth": pixels }) as CSSProperties;

/** Tells the stylesheet where the pointer is over the hero, from -0.5 to 0.5 on each axis. Touch never hovers, so it is ignored. */
function track(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--drift-x", ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
  event.currentTarget.style.setProperty("--drift-y", ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
}

function release(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.setProperty("--drift-x", "0");
  event.currentTarget.style.setProperty("--drift-y", "0");
}

/** A temple gate under office towers: the old and the new in one frame, fading into the navy on its left. */
function Backdrop() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div className="drifts absolute inset-y-0 -right-6 w-[calc(100%+3rem)] overflow-hidden lg:w-[68%]" style={depth(18)}>
        <Image
          src={gate}
          alt=""
          fill
          priority
          placeholder="blur"
          sizes="(min-width: 1024px) 68vw, 100vw"
          className="animate-drift object-cover object-[58%_42%] brightness-150 saturate-125"
        />
        <div className="absolute inset-0 bg-linear-to-r from-frame from-12% via-frame/45 via-45% to-transparent" />
        <div className="absolute inset-0 bg-linear-to-t from-frame via-transparent via-35% to-frame/35" />
      </div>
      <div className="grain" />
    </div>
  );
}

function Pitch() {
  return (
    <div className="animate-rise pb-14 [animation-delay:320ms] lg:col-span-5 lg:pt-24 lg:pb-12">
      <p className="type-tagline">
        {HERO.rooted}
        <br />
        {HERO.built}
      </p>
      <p className="type-lede mt-5 text-frame-text">{HERO.vision}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ActionLink href={GET_INVOLVED.href}>{GET_INVOLVED.label}</ActionLink>
        <ActionLink href="/counts" variant="onFrameQuiet">
          Find people near you
        </ActionLink>
      </div>
    </div>
  );
}

/**
 * The name, with the people in front of it. On a wide screen the bottom of
 * the pile hangs past the end of the hero, over the section that follows.
 */
export function Hero() {
  preload(sprite.src, { as: "image" });

  return (
    <section className="relative isolate z-10" onPointerMove={track} onPointerLeave={release}>
      <Backdrop />
      <div className="site-container relative pt-8 lg:pt-12">
        <h1 className="type-hero drifts animate-rise text-frame-text" style={depth(-10)}>
          {ORGANIZATION}
        </h1>
        <div className="-mt-[2.6vw] grid items-start gap-x-8 gap-y-10 lg:grid-cols-12">
          <PolaroidPile className="z-10 lg:col-span-7 lg:-mb-14 xl:-mb-20" />
          <Pitch />
        </div>
      </div>
    </section>
  );
}
