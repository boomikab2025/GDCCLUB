import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-sm border font-mono text-[11px] font-normal uppercase leading-[16.5px] tracking-[0.66px]",
  {
    variants: {
      variant: {
        default: "h-[22px] border-transparent bg-surface-raised px-2 text-ink-inverse",
        secondary: "h-[22px] border-hairline bg-oat px-2 text-ink-muted",
        destructive: "h-[22px] border-transparent bg-destructive px-2 text-destructive-foreground",
        outline: "h-[21px] rounded-md border-ink/30 bg-transparent px-[5px] font-display text-[11px] font-medium tracking-[0.44px] text-ink",
        accent: "h-[22px] border-primary/20 bg-primary-wash px-2 text-ink",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
