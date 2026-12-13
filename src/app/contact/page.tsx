"use client";

import React, { useState } from "react";
import { Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "923001234567";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not send message.");
      } else {
        toast.success(data.message);
        setName("");
        setEmail("");
        setPhone("");
        setSubject("");
        setMessage("");
      }
    } catch {
      toast.error("Network error while sending message.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#E8DDD0] pb-8">
        <Badge variant="gold">Patisserie Concierge</Badge>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold text-[#3B2318]">
          Contact BakeBox
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#6E5141]">
          Questions about custom wedding tiers, bulk corporate Eid hampers, allergens, or an active order? Reach our team anytime.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
              Atelier Flagship &amp; Hours
            </h2>
            <div className="space-y-4 text-sm text-[#5C3D2E]">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#C59B5F] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#3B2318]">Lahore Kitchen &amp; Studio</p>
                  <p>24-B Main Boulevard, Gulberg III, Lahore, Pakistan</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-[#C59B5F] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#3B2318]">Phone Support</p>
                  <p>+92 300 1234567 (Daily 9:00 AM – 10:00 PM PKT)</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-[#C59B5F] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#3B2318]">Email</p>
                  <p>hello@bakebox.pk</p>
                </div>
              </div>
            </div>

            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
                "Assalam-o-Alaikum BakeBox! I would like to speak with your patisserie concierge."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white hover:bg-[#20BD5A] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              Instant WhatsApp Support
            </a>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 sm:p-8 space-y-4"
        >
          <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
            Send a Message
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Full Name</Label>
              <Input
                required
                className="mt-1.5"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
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
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Phone / WhatsApp</Label>
              <Input
                className="mt-1.5"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03001234567"
              />
            </div>
            <div>
              <Label>Subject</Label>
              <Input
                required
                className="mt-1.5"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Wedding consultation, order inquiry..."
              />
            </div>
          </div>

          <div>
            <Label>Message</Label>
            <Textarea
              required
              className="mt-1.5 min-h-[140px]"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us how we can make your celebration special..."
            />
          </div>

          <Button type="submit" size="lg" disabled={sending}>
            <Send className="h-4 w-4" />
            {sending ? "Sending..." : "Send Inquiry"}
          </Button>
        </form>
      </div>
    </div>
  );
}
