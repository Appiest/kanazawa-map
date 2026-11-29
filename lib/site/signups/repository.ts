import { assertNoDatabaseError, RequestFailure } from "@/lib/server/failure";
import { serviceClient } from "@/lib/supabase/server";
import type { Signup } from "./schema";

const PERSON_ONLY = { p_location: null, p_program_areas: [], p_message: null, p_wants_updates: false };

function orNull(text: string | undefined): string | null {
  return text || null;
}

/** The answers only the "Get involved" form asks for. */
function involvement(signup: Signup) {
  if (signup.form !== "get_involved") return PERSON_ONLY;
  return {
    p_location: orNull(signup.location),
    p_program_areas: signup.programAreas,
    p_message: orNull(signup.message),
    p_wants_updates: signup.wantsUpdates,
  };
}

/** The arguments of public.record_site_signup, in supabase/migrations/0007. */
function toRecord(signup: Signup) {
  return {
    p_form: signup.form,
    p_first_name: signup.firstName,
    p_last_name: signup.lastName,
    p_email: signup.email,
    ...involvement(signup),
  };
}

/**
 * Keeps one sign-up. Without the service key there is nowhere to keep it: in
 * development the form still completes so it can be walked through, and in
 * production it says so rather than pretend.
 */
export async function recordSignup(signup: Signup): Promise<void> {
  const supabase = serviceClient();
  if (!supabase) {
    if (process.env.NODE_ENV === "production") {
      throw new RequestFailure(503, "Sign-ups are not connected yet. Email us and we will add you by hand.");
    }
    console.info("[signup] not stored, no service key:", signup.form, signup.email);
    return;
  }

  const { error } = await supabase.rpc("record_site_signup", toRecord(signup));
  assertNoDatabaseError(error);
}
