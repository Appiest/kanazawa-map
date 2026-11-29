import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { buttonClasses, type Variant } from "@/components/ui/buttonStyles";

type Props = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: Exclude<Variant, "icon" | "onFrameIcon">;
  className?: string;
  children: ReactNode;
};

/** A routed link drawn as a button, for an action that opens another page of the website. */
export function ActionLink({ variant = "onFrame", className = "", children, ...rest }: Props) {
  return (
    <Link className={buttonClasses(variant, className)} {...rest}>
      {children}
    </Link>
  );
}
