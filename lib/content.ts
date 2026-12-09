/**
 * Words the map shows outside its own panels. The introduction, the benefits
 * and the sign-up pitch live on the Nikkei Nexus website, which embeds this
 * map, so only what the map itself needs is kept here. Colors live in
 * app/theme.css under "Brand".
 */
export const SITE = {
  /** The band around the map names it and leads back to the website's home page. */
  host: { name: "Nikkei Counts", href: "/" },
  sponsor: "Nikkei Nexus",
  tagline:
    "Nikkei Counts is our community saying, together and out loud for the first time, that we are here and we count. " +
    "Join us and be counted!",
  /** The short form, where the full tagline will not fit: the map's own heading and the share sheet. */
  motto: "We are here, and we count.",
  privacy:
    "Your name and city or region show on the map. Your email is never shown to anyone. You can take yourself off at any time.",
};

/** What joining the map lets somebody do, shown before they sign in. Each has its own mark. */
export const JOIN_PERKS = [
  { mark: "person", label: "Add your tag" },
  { mark: "event", label: "Post an event" },
] as const;
