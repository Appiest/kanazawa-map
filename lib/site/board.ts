import type { StaticImageData } from "next/image";
import derekIdemoto from "@/assets/site/board/derek-idemoto.jpg";
import janYanehiro from "@/assets/site/board/jan-yanehiro.jpg";
import judyFujii from "@/assets/site/board/judy-fujii.jpg";
import michaelKanazawa from "@/assets/site/board/michael-kanazawa.jpg";
import stuartOgawa from "@/assets/site/board/stuart-ogawa.jpg";

export const BOARD_MESSAGE = {
  from: "Message from the founding board:",
  paragraphs: [
    "We all feel called into action to do something within our community to maintain and honor the " +
      "contributions to society while setting the stage for future success. Each of us have often felt " +
      "independent and alone in our career or life's journeys and too busy to focus on community.",
    "And now is the time to get involved. We want to see future generations thriving in a place where having " +
      "a Japanese name, facial features or strong affinity with Japanese culture and values is welcomed, " +
      "respected, and included as part of the fabric of America.",
  ],
};

export type BoardMember = { name: string; role: string; work: string; linkedIn: string; portrait: StaticImageData };

export const BOARD: BoardMember[] = [
  {
    name: "Michael Kanazawa",
    role: "President",
    work: "Strategy & Innovation Partner at EY, Faculty at USC IYA, Founder",
    linkedIn: "https://www.linkedin.com/in/michaelkanazawa/",
    portrait: michaelKanazawa,
  },
  {
    name: "Judy Fujii",
    role: "Secretary",
    work: "Previous Head of Global Branding and Marketing Western Digital; Fractional CMO, Startups/Growth",
    linkedIn: "https://www.linkedin.com/in/judyfujii/",
    portrait: judyFujii,
  },
  {
    name: "Stuart Ogawa",
    role: "Treasurer",
    work: "Serial Silicon Valley startup cofounder; CEO/Cofounder Prosera, Inc; Exec roles at VC/PE SaaS companies",
    linkedIn: "https://www.linkedin.com/in/stuartogawa/",
    portrait: stuartOgawa,
  },
  {
    name: "Derek Idemoto",
    role: "Director",
    work: "SVP and Head of M&A at Cisco Systems, Venture Investor at Itochu",
    linkedIn: "https://www.linkedin.com/in/derekidemoto/",
    portrait: derekIdemoto,
  },
  {
    name: "Jan Yanehiro",
    role: "Director",
    work: "Award-winning broadcast journalist, founder of Comms and Media program at Academy of Art University",
    linkedIn: "https://www.linkedin.com/in/jan-yanehiro-070915/",
    portrait: janYanehiro,
  },
];
