export const metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
        Terms and Conditions
      </h1>
      <p className="text-xs text-[#7A5C4D]">Last Updated: December 2026</p>

      <div className="space-y-5 text-sm leading-relaxed text-[#5C3D2E]">
        <section className="space-y-2">
          <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
            1. Orders &amp; Preparation Lead Times
          </h2>
          <p>
            All BakeBox products are freshly baked to order in Pakistan. Pricing is denominated in Pakistani Rupees (PKR) and verified server-side at checkout. Orders enter preparation once confirmed (or upon bank transfer verification where applicable).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
            2. Custom Cake Quotations &amp; Cancellations
          </h2>
          <p>
            Estimated totals shown in the Custom Cake Designer are indicative until confirmed by our pastry atelier. Standard catalogue orders may be cancelled prior to entering &ldquo;Baking in Progress&rdquo;. Bespoke custom orders require 48 hours notice for rescheduling.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
            3. Allergens &amp; Storage
          </h2>
          <p>
            Our kitchen handles dairy, eggs, wheat gluten, soy, peanuts, and tree nuts (almonds, hazelnuts, pistachios, walnuts). Please refrigerate cream cakes promptly upon delivery and consume within 48 hours for peak quality.
          </p>
        </section>
      </div>
    </div>
  );
}
