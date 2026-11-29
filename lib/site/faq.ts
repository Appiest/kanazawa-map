import type { Run } from "./home";

/** One answer is a list of paragraphs; a paragraph is runs so a pillar's name can be set in bold. */
export type Question = { question: string; answer: Run[][] };

const plain = (text: string): Run[] => [{ text }];

export const QUESTIONS: Question[] = [
  {
    question: "What does Nikkei Nexus actually do?",
    answer: [
      plain("Our programs are built around three pillars:"),
      [
        { text: "Connecting Community", mark: true },
        {
          text:
            " — We create intentional, cross-disciplinary connections across geographies and generations. Think " +
            "curated introductions between a young Nikkei architect in Seattle and a veteran urban planner in " +
            "Los Angeles — relationships that wouldn't otherwise happen.",
        },
      ],
      [
        { text: "Elevating Stories", mark: true },
        {
          text:
            " — We amplify the Nikkei voices shaping culture today. The chefs, designers, athletes, and public " +
            "servants whose stories aren't yet being told — brought forward through conversation, video, and " +
            "social storytelling.",
        },
      ],
      [
        { text: "Mentoring", mark: true },
        {
          text:
            " — We connect emerging Nikkei leaders with mentors across disciplines who can open doors, share " +
            "wisdom, and help the next generation find their footing.",
        },
      ],
    ],
  },
  {
    question: "Isn't this just another Japanese American community group?",
    answer: [
      plain(
        "There are many wonderful organizations focused on Japantown preservation, internment history, and " +
          "regional cultural events — and that work matters. We believe those areas are well-covered.",
      ),
      plain(
        "Nikkei Nexus is focused on the future. We're building a community that comes together to shape the " +
          "next chapter of Japanese American culture — across generations, disciplines, and geographies.",
      ),
    ],
  },
  {
    question: "Do I need to be Japanese American to participate?",
    answer: [
      plain(
        "Not at all. Nikkei Nexus is for anyone with a genuine connection to Japanese American culture — " +
          "whether that's through ancestry, family, food, art, or a deep appreciation that's grown over time.",
      ),
      plain(
        "Cultural connection isn't inherited through blood — it's built through experience, story, and " +
          "relationship. If Japanese American culture means something to you, you belong here.",
      ),
    ],
  },
  {
    question: "My family is mixed. My spouse and children aren't Japanese American. Is there a place for them?",
    answer: [
      plain(
        "This is exactly the family Nikkei Nexus is built for. The reality of Japanese American life today is " +
          "that most families are blended and multicultural — navigating what heritage means across generations.",
      ),
      plain(
        "Your spouse and children don't need a family tree to belong here. Whether it's a shared meal, a story " +
          "that resonates, or a community that welcomes everyone at the table — Nikkei Nexus is designed to " +
          "create moments of connection for the whole family, not just the member with Japanese ancestry.",
      ),
    ],
  },
  {
    question: "My friends are into Japanese food, art, sports, culture, and/or travel. Would they find value here?",
    answer: [
      plain(
        "Absolutely. Japanese culture has earned a deep and genuine following far beyond the Japanese American " +
          "community, and that appreciation is a real form of connection — one we want to deepen.",
      ),
      plain(
        "Where Nikkei Nexus adds something distinct is the bridge between cultural interest and cultural " +
          "understanding. Friends drawn to Japanese food culture might find themselves introduced to the Nikkei " +
          "chefs reshaping American kitchens. Those drawn to design might connect with the next generation of " +
          "Japanese American architects and artists. The interest they already have becomes a doorway into " +
          "something richer.",
      ),
    ],
  },
  {
    question: "Why would the next generation care about an organization like this?",
    answer: [
      plain(
        "That's exactly the audience we're designing for. Young people with Japanese ancestry or cultural " +
          "connection today are navigating identity in a world that is more mixed, more global, and more " +
          "disconnected from legacy institutions than any generation before them.",
      ),
      plain(
        "Nikkei Nexus is interest-led, not obligation-driven. A young Nikkei designer doesn't have to attend a " +
          "cultural festival to find community — they can engage through a mentorship in their field, a story " +
          "that reflects their experience, or a network of peers building careers alongside a shared cultural " +
          "thread. We're not asking the next generation to come to us. We're going to where they already are.",
      ),
    ],
  },
  {
    question: "Aren't there already too many Japanese American nonprofits?",
    answer: [
      plain(
        "We have deep respect for the organizations that have carried this community forward. Their work in " +
          "history, cultural programming, and policy is foundational — and we mean that sincerely.",
      ),
      plain(
        "What we see is a gap: connective infrastructure that links people across geographies, generations, " +
          "and disciplines in ways that aren't yet happening at scale. Nikkei Nexus is designed to be a feeder, " +
          "an amplifier, and a bridge for the broader ecosystem. Where our work overlaps with existing " +
          "organizations, we build partnerships — because a rising tide lifts all boats.",
      ),
    ],
  },
  {
    question: "Is Nikkei Nexus a membership organization?",
    answer: [
      plain(
        "No. There are no dues, no applications, and no barriers to participation. If you connect with our " +
          "mission, you're welcome to engage with our programs, follow our stories, and come to our events.",
      ),
      plain(
        "What we are actively seeking is volunteer energy and philanthropic support to fund and build our " +
          "programs. If you'd like to get involved, reach out at hello@nikkeinexus.org.",
      ),
    ],
  },
  {
    question: "Why support Nikkei Nexus over more established organizations?",
    answer: [
      plain(
        "We have enormous respect for the organizations that have carried Japanese American culture forward — " +
          "their work is essential, and we mean that sincerely.",
      ),
      plain(
        "There is a specific gap that isn't yet being filled: the future. Who is investing in the next " +
          "generation of Nikkei leaders, creators, and connectors right now? That's the work Nikkei Nexus is " +
          "here to do. Not to preserve what was — but to build what's next.",
      ),
    ],
  },
];
