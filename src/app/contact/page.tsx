"use client";

import { useState } from "react";
import { CheckCircle2, MapPin, Clock, MessageCircle } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { cleanWhatsAppNumber } from "@/lib/whatsapp";

const FAQS = [
  {
    q: "How long does a Luxury Wig Revamp take?",
    a: "Standard spa revamps take 48–72 hours from drop-off. Custom colouring or HD lace replacements take 3–5 business days.",
  },
  {
    q: "Do you ship hair & accessories outside Lagos and internationally?",
    a: "Yes. We dispatch same/next-day within Lagos, 2–4 business days nationwide, and 3–6 business days worldwide via DHL Express.",
  },
  {
    q: "Can I book bridal makeup outside the Lagos studio?",
    a: "Yes — our bridal artistry team travels nationwide and internationally by advance reservation.",
  },
];

export default function ContactPage() {
  const settings = useShopStore((s) => s.settings);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState("Hair & Wig Order");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, topic, message }),
      });
      if (res.ok) {
        setSent(true);
        setName("");
        setEmail("");
        setPhone("");
        setMessage("");
      }
    } finally {
      setLoading(false);
    }
  }

  const waUrl = `https://wa.me/${cleanWhatsAppNumber(settings.whatsappNumber)}`;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#A67C2E]">
              Concierge &amp; Studio
            </span>
            <h1 className="font-serif italic text-4xl sm:text-5xl text-[#111111] mt-2">
              Get in Touch
            </h1>
            <p className="text-sm text-[#7A756E] mt-2">
              Questions on wig sizing, revamp drop-offs, bridal dates, or custom
              wholesale bundles? Reach our team anytime.
            </p>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#A67C2E] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#111111]">Studio Address</p>
                <p className="text-[#7A756E]">{settings.studioAddress}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#A67C2E] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#111111]">Opening Hours</p>
                <p className="text-[#7A756E]">{settings.studioHours}</p>
              </div>
            </div>
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-wider uppercase"
            >
              <MessageCircle className="w-4 h-4 text-[#C59B48]" />
              Chat on WhatsApp
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E0DAD0] rounded-3xl p-6 sm:p-8">
          {sent ? (
            <div className="py-12 text-center space-y-3">
              <CheckCircle2 className="w-9 h-9 text-[#A67C2E] mx-auto" />
              <h2 className="font-serif italic text-3xl text-[#111111]">
                Message Received
              </h2>
              <p className="text-sm text-[#7A756E]">
                Our studio concierge will reply shortly.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="px-6 py-2.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold uppercase tracking-wider"
              >
                Send Another Note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-serif italic text-2xl text-[#111111]">
                Send a Concierge Note
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name *"
                  className="px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address *"
                  className="px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp"
                  className="px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none"
                />
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none"
                >
                  <option>Hair &amp; Wig Order</option>
                  <option>Wig Revamp Drop-off</option>
                  <option>Bridal Makeup Booking</option>
                  <option>Salon Appointment</option>
                </select>
              </div>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we assist you? *"
                className="w-full px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#A67C2E] transition-colors"
              >
                {loading ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* FAQ */}
      <section className="pt-8 border-t border-[#E0DAD0] space-y-6">
        <h2 className="font-serif italic text-3xl text-[#111111]">
          Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {FAQS.map((f) => (
            <div
              key={f.q}
              className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-6 space-y-2"
            >
              <h3 className="font-semibold text-sm text-[#111111]">{f.q}</h3>
              <p className="text-xs text-[#7A756E] leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
