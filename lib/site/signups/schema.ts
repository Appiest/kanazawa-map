import { z } from "zod";

/** What somebody can offer to help with on the "Get involved" form. The ids are what the database stores. */
export const PROGRAM_AREAS = [
  { id: "connecting_community", label: "Connecting community" },
  { id: "elevating_stories", label: "Elevating stories" },
  { id: "mentoring", label: "Mentor or mentee connection" },
  { id: "donating", label: "Donating or financial support" },
  { id: "other", label: "Other" },
] as const;

export type ProgramAreaId = (typeof PROGRAM_AREAS)[number]["id"];

const AREA_IDS = PROGRAM_AREAS.map((area) => area.id) as [ProgramAreaId, ...ProgramAreaId[]];

export const MESSAGE_WORD_LIMIT = 250;

export function wordCount(text: string): number {
  return text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
}

const name = z.string().trim().min(1).max(80);

const person = {
  firstName: name,
  lastName: name,
  email: z.string().trim().toLowerCase().email().max(254),
  /** A field no person can see. Anything in it means a script filled the form. */
  website: z.string().max(200).optional(),
};

export const getInvolvedSchema = z.object({
  form: z.literal("get_involved"),
  ...person,
  location: z.string().trim().max(120).optional(),
  programAreas: z.array(z.enum(AREA_IDS)).max(PROGRAM_AREAS.length).default([]),
  message: z
    .string()
    .trim()
    .max(2400)
    .refine((text) => wordCount(text) <= MESSAGE_WORD_LIMIT)
    .optional(),
  wantsUpdates: z.boolean().default(false),
});

export const stayInTouchSchema = z.object({
  form: z.literal("stay_in_touch"),
  ...person,
});

export const signupSchema = z.discriminatedUnion("form", [getInvolvedSchema, stayInTouchSchema]);

export type Signup = z.infer<typeof signupSchema>;
