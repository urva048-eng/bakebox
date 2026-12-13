import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B5F] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#3B2318] text-[#FFFDF9] hover:bg-[#523223] shadow-sm hover:shadow-md active:scale-[0.99]",
        gold:
          "bg-[#C59B5F] text-[#FFFDF9] hover:bg-[#B2874C] shadow-sm hover:shadow-md",
        blush:
          "bg-[#F4D9D8] text-[#3B2318] hover:bg-[#ECC7C5] shadow-xs",
        outline:
          "border border-[#3B2318]/25 bg-[#FFFDF9] text-[#3B2318] hover:border-[#3B2318] hover:bg-[#FAF5EE]",
        ghost:
          "text-[#3B2318] hover:bg-[#F2E9DD]/70",
        destructive:
          "bg-[#A93226] text-white hover:bg-[#922B21]",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 px-4 text-xs",
        lg: "h-12 px-7 text-base",
        icon: "h-10 w-10",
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
