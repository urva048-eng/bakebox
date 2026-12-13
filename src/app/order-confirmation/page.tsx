import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function OrderConfirmationFallbackPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
      <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
        Order Confirmation
      </h1>
      <p className="text-sm text-[#6E5141]">
        Looking for your order status? Track it with your Order ID and email or phone number, or view it in your customer dashboard.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Button asChild>
          <Link href="/track-order">Track an Order</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/account/orders">My Orders</Link>
        </Button>
      </div>
    </div>
  );
}
