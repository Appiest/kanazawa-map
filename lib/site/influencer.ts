import type { StaticImageData } from "next/image";
import derek from "@/assets/site/influencer/derek.jpg";
import judy from "@/assets/site/influencer/judy.jpg";
import kiyomiMitsuda from "@/assets/site/influencer/kiyomi-mitsuda.jpg";
import mike from "@/assets/site/influencer/mike.jpg";
import type { Run } from "./home";
import { CONTACT_EMAIL } from "./links";

/** The My Immigrant Influencer page, as Nikkei Nexus wrote it. */
export const SERIES = {
  title: "My Immigrant Influencer",
  lede:
    "Every one of us got here because someone before us crossed something — an ocean, a language barrier, a " +
    "new chapter in life. This is where we honor them.",
  aboutHeading: "The My Immigrant Influencer Series",
  about: [
    [
      { text: "The My Immigrant Influencer Series is a " },
      { text: "community storytelling", mark: true },
      {
        text:
          " project from Nikkei Nexus. We're asking community members to share a short, personal video tribute " +
          "to the immigrant who most shaped their life or career.",
      },
    ],
    [
      { text: "These aren't polished productions. They're " },
      { text: "real stories", mark: true },
      { text: ", told in your own words, on your own phone. And that's exactly what makes them powerful." },
    ],
    [
      {
        text:
          "The series launched in June during Immigrant Heritage Month — but the stories don't stop when the " +
          "month does. We'd love to hear your story.",
      },
    ],
  ] satisfies Run[][],
};

export type Story = { id: string; teller: string; poster: StaticImageData; video: string };

const video = (name: string) => `/media/influencer/${name}.mp4`;

export const STORIES: Story[] = [
  { id: "kiyomi-mitsuda", teller: "Kiyomi Mitsuda", poster: kiyomiMitsuda, video: video("kiyomi-mitsuda") },
  { id: "derek", teller: "Derek", poster: derek, video: video("derek") },
  { id: "judy", teller: "Judy", poster: judy, video: video("judy") },
  { id: "mike", teller: "Mike", poster: mike, video: video("mike") },
];

export const YOUR_STORY = {
  heading: "Who is your immigrant influencer?",
  paragraphs: [
    "A relative. A mentor. A neighbor. Someone who sacrificed, persisted, or simply kept going — and in doing " +
      "so, changed the direction of your life.",
    "If someone like that exists in your story, we want to hear about them.",
  ],
  stepsHeading: "Here's what to do",
  record:
    "Record a short video on your phone — 60 seconds or less, vertical, natural light. Talk like you're telling " +
    "a friend. No script needed.",
  prompts: [
    "Who is your Immigrant Influencer?",
    "What did they sacrifice or overcome?",
    "What did they pass down to you — a value, a memory, a way of moving through the world?",
    "How does their story push you forward today?",
  ],
  send: {
    before: "Post and send your video file to ",
    after:
      " with your name and your handle/platform if you'd like to be tagged. We will be posting a few of these " +
      "on our site/social handles. Leverage relevant hashtags #NikkeiNexus #StandingOnTheirShoulders " +
      "#ImmigrantInfluencer #AAPI",
  },
  mailto: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("My Immigrant Influencer video")}`,
  agreement:
    "By submitting, you give Nikkei Nexus permission to post and share your video across our platforms and " +
    "website. You'll be credited by name.",
};
