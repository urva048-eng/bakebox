import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Frequently Asked Questions",
};

const FAQS = [
  {
    q: "Which cities in Pakistan does BakeBox deliver to?",
    a: "We deliver fresh daily in temperature-controlled vans across Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, and Multan. Orders above PKR 8,000 qualify for complimentary delivery.",
  },
  {
    q: "How far in advance should I order a custom cake or wedding tier?",
    a: "Signature catalogue cakes require 6 to 24 hours of preparation. Custom celebration cakes require at least 48 hours notice, and multi-tier wedding/nikah cakes are best booked 5 to 7 days ahead.",
  },
  {
    q: "Are all BakeBox ingredients 100% Halal?",
    a: "Yes. Every sponge, buttercream, gelatin-free glaze, and Belgian chocolate couverture in our kitchen is 100% Halal certified.",
  },
  {
    q: "How do Bank Transfer orders work?",
    a: "When you choose Direct Bank Transfer at checkout, our Meezan Bank IBAN details are displayed along with an optional IBFT reference field. Your order remains in 'Pending Verification' until our accounts team confirms the transfer.",
  },
  {
    q: "Can I track my order after checkout?",
    a: "Yes! Every order receives a unique Order ID (such as BB-261213-XXXXX). Visit our Track Order page and enter your Order ID together with your verified email or phone number to see live baking and courier stages.",
  },
  {
    q: "How do I check allergen details (nuts, dairy, gluten)?",
    a: "Every product page lists full ingredients and clear allergen tags. If someone at your gathering has severe nut allergies, please note it at checkout or speak with our WhatsApp concierge.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-10">
      <div className="text-center space-y-3">
        <Badge variant="gold">Help &amp; Guidance</Badge>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#3B2318]">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-[#6E5141]">
          Everything you need to know about freshness, chilled delivery, payments, and custom designs.
        </p>
      </div>

      <div className="space-y-4">
        {FAQS.map((item) => (
          <details
            key={item.q}
            className="group rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6"
          >
            <summary className="cursor-pointer list-none font-display text-xl font-semibold text-[#3B2318] flex items-center justify-between gap-4">
              <span>{item.q}</span>
              <span className="text-[#C59B5F] text-2xl leading-none group-open:rotate-45 transition-transform">
                +
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-[#5C3D2E]">{item.a}</p>
          </details>
        ))}
      </div>

      <div className="rounded-3xl border border-[#E8DDD0] bg-[#FAF5EE] p-8 text-center space-y-3">
        <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
          Still have a question?
        </h2>
        <p className="text-sm text-[#6E5141]">
          Our patisserie concierge is happy to help with custom orders or event catering.
        </p>
        <Button asChild>
          <Link href="/contact">Contact Us</Link>
        </Button>
      </div>
    </div>
  );
}
