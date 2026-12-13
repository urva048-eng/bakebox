"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { registerSchema } from "@/lib/validations";
import { BakeBoxLogo } from "@/components/brand/BakeBoxLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = registerSchema.safeParse({ fullName, email, phone, password });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Please check your details.");
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      toast.error(
        "Supabase is not configured yet. Add your Supabase keys in .env.local to create accounts."
      );
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          data: {
            full_name: parsed.data.fullName,
            phone: parsed.data.phone,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
        },
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      if (data.session) {
        toast.success("Welcome to BakeBox! Your account is ready.");
        router.push("/account");
        router.refresh();
      } else {
        toast.success("Account created! Please verify your email address to sign in.");
        router.push("/login");
      }
    } catch {
      toast.error("Registration failed.");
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
            Create Your Account
          </h1>
          <p className="text-xs text-[#7A5C4D]">
            Save delivery addresses, track orders, and curate your celebration wishlist.
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <Label>Full Name</Label>
            <Input
              required
              className="mt-1.5"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Zara Ahmed"
            />
          </div>

          <div>
            <Label>Email Address</Label>
            <Input
              type="email"
              required
              className="mt-1.5"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="zara@example.com"
            />
          </div>

          <div>
            <Label>Pakistani Mobile Number</Label>
            <Input
              required
              className="mt-1.5"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="03001234567"
            />
          </div>

          <div>
            <Label>Password (Min 8 characters)</Label>
            <Input
              type="password"
              required
              minLength={8}
              className="mt-1.5"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <Button type="submit" size="lg" disabled={loading} className="w-full">
            {loading ? "Creating Account..." : "Create Account"}
          </Button>
        </form>

        <p className="text-center text-xs text-[#6E5141]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#3B2318] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
