import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "motion-button inline-flex items-center justify-center whitespace-nowrap rounded-sm border font-sans font-normal ring-offset-canvas transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "border-primary bg-primary text-primary-foreground hover:bg-primary-raised",
        accent:
          "border-primary bg-primary text-primary-foreground hover:bg-primary-raised",
        destructive:
          "border-destructive bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border-hairline-strong bg-canvas text-ink hover:bg-oat",
        "outline-dark":
          "border-hairline-dark-strong bg-surface-dark text-ink-inverse hover:bg-surface-raised",
        secondary:
          "border-hairline bg-oat text-ink hover:bg-panel",
        ghost:
          "border-transparent bg-transparent text-inherit hover:bg-black/5",
        link: "h-auto border-transparent bg-transparent px-0 text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-3 text-sm leading-none",
        sm: "h-[31px] px-2 text-[13px] leading-none",
        lg: "h-10 px-4 text-[15px] leading-none",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
