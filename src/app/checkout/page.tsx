import { Suspense } from "react";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { getStoreSettings } from "@/lib/supabase/queries";
import {
  isSafepayConfigured,
  isServiceRoleConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout",
};

export default async function CheckoutPage() {
  const { settings } = await getStoreSettings();
  const safepayEnabled = isSafepayConfigured();
  const supabaseReady = isSupabaseConfigured() && isServiceRoleConfigured();

  return (
    <Suspense fallback={<div className="p-16 text-center">Loading checkout...</div>}>
      <CheckoutClient
        settings={settings}
        safepayEnabled={safepayEnabled}
        supabaseReady={supabaseReady}
      />
    </Suspense>
  );
}
