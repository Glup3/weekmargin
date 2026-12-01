import { Button } from "@ui-sdk/react/button";
import type { ComponentProps } from "react";

const variants = {
  default: "border-control bg-surface text-ink hover:bg-canvas",
  primary: "border-accent bg-accent text-white hover:bg-accent-strong",
  danger: "border-danger bg-danger text-white hover:bg-danger/90",
  quiet: "border-transparent text-accent underline underline-offset-3 hover:bg-canvas",
};

type Props = Omit<ComponentProps<typeof Button>, "className"> & {
  variant?: keyof typeof variants;
};

export function ActionButton({ variant = "default", ...props }: Props) {
  return (
    <Button
      type="button"
      focusableWhenDisabled
      className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold aria-disabled:cursor-default aria-disabled:opacity-65 sm:px-4 ${variants[variant]}`}
      {...props}
    />
  );
}
