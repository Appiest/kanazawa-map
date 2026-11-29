/** The words on the home page, as Nikkei Nexus wrote them. */
export const HERO = {
  rooted: "Rooted in heritage.",
  built: "Built for the future.",
  vision:
    "Our vision is to connect and engage Americans with Japanese heritage or deep cultural connection " +
    "into a community that learns, mentors and keeps the culture and values relevant in our lives for " +
    "today and the future.",
  collageAlt: "A pile of instant photos, each one a smiling person, from teenagers to grandparents",
};

export const JOIN_IN = [
  { verb: "Strengthening", rest: "community connections" },
  { verb: "Reinforcing", rest: "cultural presence and values" },
  { verb: "Sharing", rest: "new stories of leadership and success" },
  { verb: "Helping", rest: "others reach their full potential" },
  { verb: "Inviting", rest: "everyone to learn and grow" },
] as const;

/** A run of text; `mark` lights the phrases the organization set in bold. */
export type Run = { text: string; mark?: true };

export const WHY_NOW: { photoAlt: string; figures: { value: string; meaning: string }[]; paragraphs: Run[][] } = {
  photoAlt: "Sixteen people of every generation standing close together and smiling, several wearing name tags",
  figures: [
    { value: "60+", meaning: "people came to the 2026 networking dinner where Nikkei Nexus began" },
    { value: "18–80", meaning: "was the range of ages in the room that night" },
  ],
  paragraphs: [
    [
      { text: "Nikkei Nexus", mark: true },
      {
        text:
          " was born from a simple but urgent observation: while Japanese Americans have shaped this " +
          "country in extraordinary ways — the quiet everyday acts of building community — our collective " +
          "story has never fully caught up to who we are today. At a 2026 networking dinner, that included " +
          "over sixty people ranging from 18 to 80 year olds, we found a common call to action.",
      },
    ],
    [
      {
        text:
          "We came together to build what didn't yet exist: a dedicated home for the next chapter of our " +
          "collective identity, Americans with Japanese heritage or close cultural ties. We are ",
      },
      { text: "inclusive by design", mark: true },
      {
        text:
          " — welcoming every generation, every mixed-heritage family, every newly arrived Nikkei, and " +
          "every person still figuring out what their Japanese ancestry or connection means to them.",
      },
    ],
    [
      { text: "We are " },
      { text: "forward-looking by intent", mark: true },
      {
        text:
          ", investing in emerging leaders, creators, and public servants who will carry this culture " +
          "into the future. We are ",
      },
      { text: "collaborative by conviction", mark: true },
      {
        text:
          ", working hand-in-hand with the remarkable organizations and initiatives already serving our " +
          "community — because a rising tide lifts all boats, and the future of Nikkei America is " +
          "something to build together.",
      },
    ],
  ],
};

export const GET_INVOLVED_COPY = {
  heading: "Get involved",
  pitch: "Join our mission to build a vibrant Nikkei future. Share your skills and voice to help us grow.",
};
