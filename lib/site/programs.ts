/** The programs page, as Nikkei Nexus wrote it. Each program carries the Japanese proverb the organization paired with it. */
export const PROGRAMS_INTRO = {
  need:
    "Our community needs helping hands so our goal is to create small teams focused on specific events or " +
    "tasks that become easily manageable and contained within all of our busy lives. We also look to partner " +
    "with organizations and sponsor new initiatives where there are gaps.",
  invitation: { before: "If you, or your organization, would like to ", link: "get involved", after: " please sign up to help." },
};

export type ProverbFigure = "arrows" | "river" | "teacher";

export const PROGRAMS: {
  name: string;
  what: string;
  who: string;
  proverb: { saying: string; meaning: string };
  figure: ProverbFigure;
}[] = [
  {
    name: "Connecting community",
    what: "Networking events, roundtable discussions, webcasts, panel discussion.",
    who: "Looking for people who can help design, organize, and deliver programs in cities across America.",
    proverb: { saying: "One arrow is easily broken, but not ten in a bundle.", meaning: "Strength is formed through unity." },
    figure: "arrows",
  },
  {
    name: "Elevating stories",
    what: "Content focused on Nikkei successes, leadership profiles and untold stories.",
    who: "Connecting journalists, authors, producers, directors and artists to get stories produced and heard.",
    proverb: { saying: "A quiet river runs deep.", meaning: "Powerful stories with deep meaning can be shared without shouting." },
    figure: "river",
  },
  {
    name: "Mentoring",
    what: "Enabling people to reach their full potential through shared experiences and lessons learned.",
    who: "Identifying both mentors and up-and-coming leaders who are seeking advice and support to reach their goals.",
    proverb: {
      saying: "Better than a thousand days of diligent study is one day with a great teacher.",
      meaning: "Wisdom shared.",
    },
    figure: "teacher",
  },
];

export const FEATURED_PROGRAM = {
  name: "The My Immigrant Influencer Series",
  summary:
    "A community storytelling project from Nikkei Nexus. We're asking community members to share a short, " +
    "personal video tribute to the immigrant who most shaped their life or career.",
  href: "/immigrantinfluencer",
};
