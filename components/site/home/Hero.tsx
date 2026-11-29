"use client";

import Image from "next/image";
import { motion } from "motion/react";
import collage from "@/assets/site/hero-collage.webp";
import gate from "@/assets/site/hero-gate.jpg";
import { ActionLink } from "@/components/site/ActionLink";
import { HERO } from "@/lib/site/home";
import { GET_INVOLVED, ORGANIZATION } from "@/lib/site/links";
import { useLayerShift, usePointerDrift, type Pointer } from "./usePointerDrift";

/** A temple gate under office towers: the old and the new in one frame, fading into the navy on its left. */
function Backdrop({ pointer }: { pointer: Pointer }) {
  const shift = useLayerShift(pointer, 18);
  return (
    <motion.div className="absolute inset-y-0 -right-6 w-[calc(100%+3rem)] overflow-hidden lg:w-[68%]" style={shift} aria-hidden>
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
    </motion.div>
  );
}

/** The photos sit in front of the name, so the people cover part of the letters. */
function Collage({ pointer }: { pointer: Pointer }) {
  const shift = useLayerShift(pointer, -34);
  return (
    <motion.div className="relative z-10 lg:col-span-7 lg:-ml-10" style={shift}>
      <Image
        src={collage}
        alt={HERO.collageAlt}
        priority
        sizes="(min-width: 1024px) 56vw, 100vw"
        className="animate-rise h-auto w-full brightness-125 drop-shadow-2xl [animation-delay:180ms]"
      />
    </motion.div>
  );
}

function Pitch() {
  return (
    <div className="animate-rise pb-14 [animation-delay:320ms] lg:col-span-5 lg:self-center lg:pb-0">
      <p className="type-heading">
        <span className="font-bold">{HERO.rooted}</span> <span className="font-light text-glow">{HERO.built}</span>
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

export function Hero() {
  const { pointer, track, release } = usePointerDrift();
  const titleShift = useLayerShift(pointer, -10);

  return (
    <section className="relative isolate overflow-hidden" onPointerMove={track} onPointerLeave={release}>
      <Backdrop pointer={pointer} />
      <div className="grain" aria-hidden />
      <div className="site-container relative pt-8 lg:pt-12">
        <motion.h1 className="type-hero animate-rise text-frame-text lg:whitespace-nowrap" style={titleShift}>
          {ORGANIZATION}
        </motion.h1>
        <div className="-mt-[3.4vw] grid items-end gap-x-8 gap-y-10 lg:grid-cols-12">
          <Collage pointer={pointer} />
          <Pitch />
        </div>
      </div>
    </section>
  );
}
