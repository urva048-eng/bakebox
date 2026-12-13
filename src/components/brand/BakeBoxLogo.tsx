import Image from "next/image";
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
      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#C59B5F]/75 bg-[#FAF5EE] shadow-sm transition-transform duration-300 group-hover:scale-105">
        <Image
          src="/images/bakebox-logo.jpg"
          alt="BakeBox Artisan Patisserie Crest"
          fill
          sizes="48px"
          className="object-cover scale-115"
          priority
        />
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
