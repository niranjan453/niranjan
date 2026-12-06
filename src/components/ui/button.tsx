import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

const styles = cva("button", {
  variants: {
    variant: {
      primary: "primary",
      secondary: "secondary",
    },
  },
  defaultVariants: { variant: "primary" },
});

type ButtonProps = ComponentProps<"button"> & VariantProps<typeof styles> & { asChild?: boolean };

export function Button({ asChild, className, variant, type, ...props }: ButtonProps) {
  const Element = asChild ? Slot : "button";
  return <Element data-slot="button" className={styles({ variant, className })}
    type={asChild ? undefined : type ?? "button"} {...props} />;
}
