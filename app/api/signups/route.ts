import { failureResponse } from "@/lib/server/failure";
import { readJson } from "@/lib/server/request";
import { notifyOfSignup } from "@/lib/site/signups/notify";
import { recordSignup } from "@/lib/site/signups/repository";
import { signupSchema } from "@/lib/site/signups/schema";

/** The website's two forms: "Get involved" and "Stay in touch". */
export async function POST(request: Request) {
  const parsed = signupSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return Response.json({ error: "Check your name and email address, then send it again." }, { status: 400 });
  }

  // A script that fills the unseen field is told it worked and nothing is kept.
  if (parsed.data.website) return Response.json({ ok: true }, { status: 201 });

  try {
    await recordSignup(parsed.data);
    await notifyOfSignup(parsed.data);
    return Response.json({ ok: true }, { status: 201 });
  } catch (cause) {
    return failureResponse(cause);
  }
}
