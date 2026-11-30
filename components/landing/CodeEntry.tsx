"use client";

import { useState } from "react";
import { SignInIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { verifySignInCode } from "@/lib/supabase/browser";

/** Supabase codes are 6 to 10 digits, set per project. This project sends 8. */
const SHORTEST_CODE = 6;
const LONGEST_CODE = 10;

const digitsOf = (text: string) => text.replace(/\D/g, "").slice(0, LONGEST_CODE);

type State = { status: "idle" } | { status: "checking" } | { status: "failed"; message: string };

/**
 * Shown once the email is on its way. Typing the code signs in on this
 * device, even when the email was read on another one. A successful check
 * changes the session, which closes the panel by itself.
 */
export function CodeEntry({ email }: { email: string }) {
  const [code, setCode] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });

  const check = async () => {
    setState({ status: "checking" });
    try {
      await verifySignInCode(email, code);
    } catch (cause) {
      setState({ status: "failed", message: cause instanceof Error ? cause.message : "That code did not work" });
    }
  };

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (code.length >= SHORTEST_CODE) void check();
        else setState({ status: "failed", message: "Type every digit of the code." });
      }}
    >
      <div className="space-y-1.5">
        <h2 className="text-lg font-semibold text-text-primary">Check your email</h2>
        <p className="text-[0.9375rem] leading-relaxed text-text-body">
          We sent a link and a code to {email}. Open the link, or type the code here.
        </p>
      </div>
      <Field
        label="Code"
        value={code}
        onChange={(value) => setCode(digitsOf(value))}
        required
        autoFocus
        inputMode="numeric"
        autoComplete="one-time-code"
        error={state.status === "failed" ? state.message : undefined}
      />
      <Button type="submit" disabled={state.status === "checking"}>
        <SignInIcon size={16} aria-hidden />
        {state.status === "checking" ? "Signing in" : "Sign in"}
      </Button>
    </form>
  );
}
