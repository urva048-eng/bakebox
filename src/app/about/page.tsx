import Image from "next/image";
import Link from "next/link";
import { Award, ChefHat, HeartHandshake, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "About Us",
  description: "Discover the story, craftsmanship, and ingredients behind BakeBox Patisserie Pakistan.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-16">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-5">
          <Badge variant="gold">Our Heritage &amp; Craft</Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#3B2318] leading-tight">
            Where French Patisserie Meets Pakistani Hospitality
          </h1>
          <p className="text-base leading-relaxed text-[#5C3D2E]">
            Founded in Gulberg, Lahore, BakeBox was created with a singular promise:
            celebration desserts should be baked fresh to order with uncompromising
            ingredients—never frozen, never overly sweet, and always presented like a
            keepsake gift.
          </p>
          <p className="text-base leading-relaxed text-[#5C3D2E]">
            From 70% Callebaut dark chocolate truffles to saffron cardamom milk cakes
            and sculpted multi-tier wedding centerpieces, our pastry kitchen serves homes
            across Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, and Multan.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button size="lg" asChild>
              <Link href="/shop">Explore Our Menu</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/custom-cake">Commission a Custom Cake</Link>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-[#E8DDD0] shadow-lg">
            <Image
              src="/images/about-bakery.jpg"
              alt="BakeBox artisan pastry kitchen"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {[
          {
            icon: ChefHat,
            title: "Small-Batch Mastery",
            text: "Every sponge, fruit compote, and Swiss meringue buttercream is prepared fresh daily in small batches.",
          },
          {
            icon: Award,
            title: "100% Halal & Pure Butter",
            text: "We strictly bake with pure cultured dairy butter, free-range eggs, and certified Halal couverture chocolates.",
          },
          {
            icon: HeartHandshake,
            title: "White-Glove Chilled Vans",
            text: "Dedicated temperature-controlled couriers keep delicate florals and cream cakes pristine until your doorstep.",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-7 space-y-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F4D9D8]/70 text-[#3B2318]">
              <item.icon className="h-5 w-5" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
              {item.title}
            </h2>
            <p className="text-sm leading-relaxed text-[#6E5141]">{item.text}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[2rem] bg-[#3B2318] p-8 sm:p-12 text-[#FFFDF9] flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#E7C792]">
            <Sparkles className="h-3.5 w-3.5" /> Corporate &amp; Wedding Concierge
          </p>
          <h2 className="font-display text-3xl font-semibold">
            Planning a Nikah, Walima, or Corporate Gifting Drive?
          </h2>
          <p className="text-sm text-[#E3D5C5]">
            Speak directly with our senior event pastry consultant for tasting boxes and tiered quotations.
          </p>
        </div>
        <Button variant="gold" size="lg" asChild>
          <Link href="/contact">Contact Concierge</Link>
        </Button>
      </div>
    </div>
  );
}
