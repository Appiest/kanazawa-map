/** Where the website's own navigation, contact line and social icons point. */
export const ORGANIZATION = "Nikkei Nexus";

export const CONTACT_EMAIL = "hello@nikkeinexus.org";

export const DESCRIPTOR =
  "A nonprofit corporation focused on connecting community, mentoring, educating and celebrating " +
  "contributions through people with shared Japanese heritage or cultural connections.";

export const NAV = [
  { href: "/programs", label: "Programs" },
  { href: "/immigrantinfluencer", label: "Stories" },
  { href: "/about", label: "The board" },
  { href: "/counts", label: "Nikkei Counts" },
  { href: "/faq", label: "FAQ" },
] as const;

export const SUPPORT = { href: "/support-us", label: "Support us" } as const;

export const GET_INVOLVED = { href: "/#get-involved", label: "Get involved" } as const;

export type SocialName = "Facebook" | "Instagram" | "LinkedIn" | "TikTok";

export const SOCIALS: { name: SocialName; href: string }[] = [
  { name: "Facebook", href: "https://www.facebook.com/profile.php?id=61590308062228" },
  { name: "Instagram", href: "https://www.instagram.com/nikkeinexus/" },
  { name: "LinkedIn", href: "https://www.linkedin.com/company/nikkei-nexus/" },
  { name: "TikTok", href: "https://www.tiktok.com/@nikkeinexus" },
];
