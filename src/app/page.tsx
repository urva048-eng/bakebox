import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  ChefHat,
  Gift,
  Palette,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import {
  getApprovedTestimonials,
  getCategories,
  getProducts,
} from "@/lib/supabase/queries";
import { ProductCard } from "@/components/shop/ProductCard";
import { CakeRecommender } from "@/components/shop/CakeRecommender";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ categories }, { products, isPreviewMode }, { reviews }] =
    await Promise.all([
      getCategories(),
      getProducts(),
      getApprovedTestimonials(),
    ]);

  const featuredProducts = products.filter((p) => p.is_featured).slice(0, 4);
  const bestSellers = products.filter((p) => p.is_bestseller).slice(0, 4);
  const newArrivals = products.filter((p) => p.is_new_arrival).slice(0, 4);
  const specialOffers = products.filter((p) => p.is_special_offer).slice(0, 3);

  return (
    <div className="pb-20">
      {isPreviewMode && (
        <div className="border-b border-[#E8DDD0] bg-[#F4D9D8]/45 px-4 py-2 text-center text-xs text-[#3B2318]">
          <span>
            <strong>Sample Catalogue Preview:</strong> Displaying BakeBox&apos;s curated Pakistani sample menu. Connect your Supabase credentials in{" "}
            <code className="rounded bg-[#FFFDF9] px-1.5 py-0.5">.env.local</code> for live database orders &amp; accounts.
          </span>
        </div>
      )}

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FFFDF9] via-[#FAF5EE] to-[#FAF5EE]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6 space-y-6">
            <Badge variant="gold" className="px-3.5 py-1 text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              Pakistan&apos;s Luxury Artisan Patisserie
            </Badge>

            <h1 className="font-display text-5xl font-semibold tracking-tight text-[#3B2318] sm:text-6xl lg:text-[4.25rem] leading-[1.06]">
              Freshly Baked.{" "}
              <span className="italic text-[#8A6531]">Beautifully</span>{" "}
              Delivered.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#624637] sm:text-lg">
              Handcrafted celebration cakes, Belgian dark chocolate truffles, and
              bespoke wedding centerpieces baked fresh every morning with pasture
              butter, Kashmiri saffron, and Callebaut couverture.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/shop"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#3B2318] px-7 text-sm font-semibold text-[#FFFDF9] shadow-md transition-all hover:bg-[#523223] hover:shadow-lg"
              >
                Shop Now
                <ArrowRight className="h-4 w-4 text-[#E7C792]" />
              </Link>
              <Link
                href="/custom-cake"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-[#3B2318]/25 bg-[#FFFDF9] px-7 text-sm font-semibold text-[#3B2318] transition-all hover:border-[#C59B5F] hover:bg-[#F4D9D8]/35"
              >
                <Palette className="h-4 w-4 text-[#C59B5F]" />
                Customize Your Cake
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-[#E8DDD0] pt-6">
              <div>
                <p className="font-display text-2xl font-bold text-[#3B2318]">100%</p>
                <p className="text-xs text-[#7A5C4D]">Halal &amp; Fresh Daily</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#3B2318]">6 Cities</p>
                <p className="text-xs text-[#7A5C4D]">Chilled Delivery Van</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#3B2318]">4.9 ★</p>
                <p className="text-xs text-[#7A5C4D]">Celebration Rating</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[2rem] border border-[#E8DDD0] shadow-[0_24px_60px_rgba(59,35,24,0.14)]">
              <Image
                src="/images/hero-cake.jpg"
                alt="BakeBox signature two-tier Swiss meringue buttercream cake with blush macarons and gold leaf"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2D1A12]/45 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between rounded-2xl border border-white/25 bg-[#FFFDF9]/90 p-4 backdrop-blur-md">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8A6531]">
                    Atelier Signature
                  </p>
                  <p className="font-display text-lg font-semibold text-[#3B2318]">
                    Bespoke Celebration &amp; Nikah Tiers
                  </p>
                </div>
                <Link
                  href="/custom-cake"
                  className="rounded-full bg-[#3B2318] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#523223]"
                >
                  Design Yours
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6531]">
              Curated Collections
            </p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#3B2318]">
              Popular Categories
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B2318] hover:text-[#8A6531]"
          >
            Browse All 10 Categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group relative overflow-hidden rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#F5EDE2]">
                <Image
                  src={cat.image_url || "/images/hero-cake.jpg"}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 50vw, 20vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="pt-3 pb-1 text-center">
                <h3 className="font-display text-lg font-semibold text-[#3B2318] group-hover:text-[#8A6531]">
                  {cat.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6531]">
              Chef&apos;s Selection
            </p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#3B2318]">
              Featured Patisserie Creations
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B2318] hover:text-[#8A6531]"
          >
            View Full Menu <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* GIFT BOX SPOTLIGHT BANNER */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 overflow-hidden rounded-[2rem] border border-[#E8DDD0] bg-[#3B2318] text-[#FAF5EE] lg:grid-cols-12 shadow-xl">
          <div className="relative min-h-[280px] lg:col-span-6">
            <Image
              src="/images/gift-box-luxury.jpg"
              alt="BakeBox Luxury Gift Hamper"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-6 space-y-5">
            <Badge variant="gold" className="w-fit bg-[#C59B5F]/20 text-[#E7C792]">
              <Gift className="h-3.5 w-3.5" />
              Curated Keepsake Hampers
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#FFFDF9]">
              Build Your Own Luxury Gift Box
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#E3D5C5]">
              Pair rose pistachio macarons, molten Belgian fudge brownies, New York
              cookies, and blush cupcakes in a ribbon-tied keepsake box with a
              handwritten note for Eid, birthdays, or corporate gifting.
            </p>
            <div>
              <Link
                href="/gift-box"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#C59B5F] px-6 text-sm font-semibold text-[#2D1A12] hover:bg-[#D5AD72] transition-colors"
              >
                Start Building Your Box
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SMART CAKE RECOMMENDER */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <CakeRecommender products={products} />
      </section>

      {/* BEST SELLERS */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6531]">
              Most Loved Across Pakistan
            </p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#3B2318]">
              BakeBox Best Sellers
            </h2>
          </div>
          <Link
            href="/shop?sort=bestsellers"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B2318] hover:text-[#8A6531]"
          >
            Shop Best Sellers <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* NEW ARRIVALS & SPECIAL OFFERS */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
        <div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6531]">
                Fresh From The Oven
              </p>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#3B2318]">
                New Arrivals
              </h2>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-[#E8DDD0] bg-gradient-to-br from-[#F4D9D8]/45 via-[#FFFDF9] to-[#FAF5EE] p-6 sm:p-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Badge variant="blush">Limited Season Savings</Badge>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#3B2318]">
                Special Celebration Offers
              </h2>
            </div>
            <p className="text-sm text-[#6E5141]">
              Plus use code <strong className="text-[#3B2318]">BAKE10</strong> at checkout for 10% off.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {specialOffers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE BAKEBOX */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6531]">
            The BakeBox Standard
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#3B2318]">
            Why Discerning Hosts Choose BakeBox
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: ChefHat,
              title: "Baked to Order",
              desc: "Never frozen. Every sponge, ganache, and lamination is crafted fresh for your selected delivery slot.",
            },
            {
              icon: Award,
              title: "Noble Ingredients",
              desc: "Callebaut Belgian chocolate, Iranian pistachios, Kashmiri saffron, and 100% pure pasture butter.",
            },
            {
              icon: Truck,
              title: "Chilled White-Glove Delivery",
              desc: "Temperature-controlled delivery across Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, and Multan.",
            },
            {
              icon: ShieldCheck,
              title: "Verified Quality & Halal",
              desc: "100% Halal certified kitchen with clear allergen transparency and tamper-sealed luxury keepsake boxes.",
            },
          ].map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 shadow-xs"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4D9D8]/70 text-[#3B2318]">
                <pillar.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-[#3B2318]">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6E5141]">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CUSTOMER TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6531]">
              Guest Impressions
            </p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#3B2318]">
              Celebrated Across Homes
            </h2>
          </div>
          {reviews.some((r) => r.is_sample_review) && (
            <span className="text-xs text-[#8A6D5C]">
              Includes clearly labeled sample reviews for initial showcase
            </span>
          )}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {reviews.slice(0, 4).map((review) => (
            <div
              key={review.id}
              className="flex flex-col justify-between rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-[#C59B5F]">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  {review.is_sample_review && (
                    <Badge variant="outline" className="text-[10px]">
                      Sample Review
                    </Badge>
                  )}
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold text-[#3B2318]">
                  {review.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#624637]">
                  &ldquo;{review.comment}&rdquo;
                </p>
              </div>
              <p className="mt-4 pt-3 border-t border-[#F0E6DA] text-xs font-semibold text-[#3B2318]">
                {review.author_name}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
