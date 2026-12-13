"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";

export function WhatsAppFloat() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "923001234567";
  const href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(
    "Assalam-o-Alaikum BakeBox! I have a question about ordering a cake."
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp BakeBox Support"
      className="fixed bottom-5 left-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#3B2318] border border-[#C59B5F]/60 px-4 py-2.5 text-xs font-semibold text-[#FFFDF9] shadow-lg transition-all hover:scale-105 hover:bg-[#523223]"
    >
      <MessageCircle className="h-4 w-4 text-[#25D366]" />
      <span className="hidden sm:inline">WhatsApp Concierge</span>
    </a>
  );
}
