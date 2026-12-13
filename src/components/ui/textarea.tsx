import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[100px] w-full rounded-xl border border-[#E2D6C8] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#3B2318] placeholder:text-[#9A7F70] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B5F] focus-visible:border-[#C59B5F] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
