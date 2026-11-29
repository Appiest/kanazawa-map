import { sendEmail } from "@/lib/email/send";
import { PROGRAM_AREAS, type Signup } from "./schema";

const FORM_NAMES: Record<Signup["form"], string> = {
  get_involved: "Get involved",
  stay_in_touch: "Stay in touch",
};

function areaLabels(signup: Signup): string {
  if (signup.form !== "get_involved" || signup.programAreas.length === 0) return "None chosen";
  return PROGRAM_AREAS.filter((area) => signup.programAreas.includes(area.id))
    .map((area) => area.label)
    .join(", ");
}

function details(signup: Signup): string[] {
  const lines = [`Name: ${signup.firstName} ${signup.lastName}`, `Email: ${signup.email}`];
  if (signup.form !== "get_involved") return lines;
  return [
    ...lines,
    `City or state: ${signup.location || "Not given"}`,
    `Program areas: ${areaLabels(signup)}`,
    `Wants news by email: ${signup.wantsUpdates ? "Yes" : "No"}`,
    "",
    signup.message || "No message.",
  ];
}

/**
 * Tells the organization somebody signed up, at the address in
 * SIGNUP_NOTIFY_TO. The sign-up is already stored, so a failed email never
 * fails the form.
 */
export async function notifyOfSignup(signup: Signup): Promise<void> {
  const to = process.env.SIGNUP_NOTIFY_TO;
  if (!to) return;

  await sendEmail({
    to,
    subject: `${FORM_NAMES[signup.form]}: ${signup.firstName} ${signup.lastName}`,
    text: details(signup).join("\n"),
    replyTo: signup.email,
  });
}
