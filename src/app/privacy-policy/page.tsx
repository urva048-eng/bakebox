export const metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
        Privacy Policy
      </h1>
      <p className="text-xs text-[#7A5C4D]">Effective Date: December 2026</p>

      <div className="space-y-5 text-sm leading-relaxed text-[#5C3D2E]">
        <section className="space-y-2">
          <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
            1. Information We Collect
          </h2>
          <p>
            BakeBox collects only the information necessary to prepare and deliver your bakery orders: your name, email address, Pakistani mobile phone number, delivery addresses, custom cake reference images, and order history.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
            2. Payment &amp; Security
          </h2>
          <p>
            We never store raw card numbers on BakeBox servers. Online card payments are processed via verified server-side gateway sessions, and bank transfers are verified manually by authorized BakeBox administrators. Row Level Security (RLS) isolates customer records so only you and authorized staff can view your order history.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
            3. Contact &amp; Deletion Requests
          </h2>
          <p>
            You may request updates or deletion of your account information anytime by emailing hello@bakebox.pk.
          </p>
        </section>
      </div>
    </div>
  );
}
