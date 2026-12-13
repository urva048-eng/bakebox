"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { BakeBoxLogo } from "@/components/brand/BakeBoxLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) {
      toast.error("Connect Supabase in .env.local to send password reset emails.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      if (error) {
        toast.error(error.message);
      } else {
        setSent(true);
        toast.success("Password reset email sent!");
      }
    } catch {
      toast.error("Unable to send reset link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-[2rem] border border-[#E8DDD0] bg-[#FFFDF9] p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BakeBoxLogo />
          </div>
          <h1 className="pt-2 font-display text-3xl font-semibold text-[#3B2318]">
            Reset Your Password
          </h1>
          <p className="text-xs text-[#7A5C4D]">
            Enter the email linked to your BakeBox account and we&apos;ll send a recovery link.
          </p>
        </div>

        {sent ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center text-sm text-emerald-800">
            Check your inbox for the reset link. Follow it to choose a new password.
          </div>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <Label>Email Address</Label>
              <Input
                type="email"
                required
                className="mt-1.5"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <Button type="submit" size="lg" disabled={loading} className="w-full">
              {loading ? "Sending..." : "Send Reset Link"}
            </Button>
          </form>
        )}

        <p className="text-center text-xs text-[#6E5141]">
          Remembered your password?{" "}
          <Link href="/login" className="font-semibold text-[#3B2318] hover:underline">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
