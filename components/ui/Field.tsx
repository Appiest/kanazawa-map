"use client";

import { useId } from "react";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  /** What to change, shown under the field and read out with it. */
  error?: string;
  maxLength?: number;
  multiline?: boolean;
  autoFocus?: boolean;
  required?: boolean;
  type?: "text" | "email" | "url";
  inputMode?: "text" | "email" | "url" | "numeric";
  autoComplete?: string;
  rows?: number;
};

/**
 * A thin neutral border on a rounded input is the one place a border and a
 * radius belong together; everything else here takes depth from shadow.
 */
const CONTROL =
  "w-full rounded-control border border-field-border bg-bg-surface px-3 py-2 text-[0.9375rem] " +
  "text-text-primary placeholder:text-text-disabled transition-[border-color] duration-150 " +
  "focus:border-paper-600 focus:outline-none";

/** The ids of whatever notes sit under the field, so a screen reader reads them with it. */
function describedBy(...ids: (string | undefined)[]): string | undefined {
  const present = ids.filter(Boolean);
  return present.length > 0 ? present.join(" ") : undefined;
}

function Note({ id, tone, children }: { id?: string; tone: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className={`text-sm ${tone}`}>
      {children}
    </p>
  );
}

type ControlProps = Props & { id: string; notes?: string };

function Control({ id, notes, ...field }: ControlProps) {
  const shared = {
    id,
    value: field.value,
    placeholder: field.placeholder,
    maxLength: field.maxLength,
    autoFocus: field.autoFocus,
    required: field.required,
    "aria-describedby": notes,
    "aria-invalid": field.error ? true : undefined,
    onChange: (event: { target: { value: string } }) => field.onChange(event.target.value),
  };

  if (field.multiline) return <textarea {...shared} rows={field.rows ?? 3} className={`${CONTROL} resize-none`} />;
  return (
    <input
      {...shared}
      type={field.type ?? "text"}
      inputMode={field.inputMode}
      autoComplete={field.autoComplete}
      className={CONTROL}
    />
  );
}

export function Field(props: Props) {
  const id = useId();
  const hintId = props.hint ? `${id}-hint` : undefined;
  const errorId = props.error ? `${id}-error` : undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-text-primary">
        {props.label}
      </label>
      <Control {...props} id={id} notes={describedBy(errorId, hintId)} />
      <Note id={errorId} tone="text-clay-700">
        {props.error}
      </Note>
      <Note id={hintId} tone="text-text-secondary">
        {props.hint}
      </Note>
    </div>
  );
}
