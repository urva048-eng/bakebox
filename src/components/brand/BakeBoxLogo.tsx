import Link from "next/link";
import { cn } from "@/lib/utils";

export function BakeBoxLogo({
  className,
  showTagline = false,
  light = false,
}: {
  className?: string;
  showTagline?: boolean;
  light?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-3 group", className)}
      aria-label="BakeBox Home"
    >
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#3B2318] border border-[#C59B5F]/60 shadow-sm transition-transform duration-300 group-hover:scale-105">
        <svg
          viewBox="0 0 40 40"
          className="h-6 w-6"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 10H22.5C26.2 10 28.8 12.1 28.8 15.3C28.8 17.6 27.4 19.2 25.1 19.9C27.9 20.5 29.6 22.5 29.6 25.3C29.6 28.9 26.8 31.2 22.8 31.2H12V10ZM21.7 18.7C24 18.7 25.3 17.5 25.3 15.7C25.3 13.9 24 12.8 21.7 12.8H15.4V18.7H21.7ZM22.3 28.4C24.8 28.4 26.2 27.2 26.2 25.1C26.2 23 24.8 21.7 22.3 21.7H15.4V28.4H22.3Z"
            fill="#FFFDF9"
          />
          <circle cx="31.5" cy="9.5" r="2.2" fill="#F4D9D8" />
        </svg>
      </span>
      <div className="flex flex-col">
        <span
          className={cn(
            "font-display text-2xl font-bold tracking-tight leading-none",
            light ? "text-[#FFFDF9]" : "text-[#3B2318]"
          )}
        >
          Bake<span className="text-[#C59B5F]">Box</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              "text-[10px] uppercase tracking-[0.22em] mt-1",
              light ? "text-[#E8DDD0]" : "text-[#7A5C4D]"
            )}
          >
            Artisan Patisserie
          </span>
        )}
      </div>
    </Link>
  );
}
