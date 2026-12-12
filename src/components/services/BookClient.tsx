"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, CreditCard, MessageCircle } from "lucide-react";
import { ServiceDTO } from "@/components/services/ServicesMenuClient";
import { useShopStore } from "@/store/useShopStore";
import { formatMoney } from "@/lib/currency";

const TIME_SLOTS = [
  "09:30 AM",
  "11:00 AM",
  "12:30 PM",
  "02:00 PM",
  "03:30 PM",
  "05:00 PM",
];

export function BookClient({ services }: { services: ServiceDTO[] }) {
  const searchParams = useSearchParams();
  const { currency, settings } = useShopStore();

  const preSlug = searchParams.get("service");
  const preCat = searchParams.get("category")?.toUpperCase();
  const confirmedCode = searchParams.get("confirmed");
  const reference = searchParams.get("reference") || searchParams.get("trxref");

  const initialService =
    services.find((s) => s.slug === preSlug) ||
    services.find((s) => s.category === preCat) ||
    services[0];

  const [serviceId, setServiceId] = useState(initialService?.id || "");
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[1]);
  const [wigDropoffDate, setWigDropoffDate] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentChannel, setPaymentChannel] = useState<"PAYSTACK" | "WHATSAPP">(
    "PAYSTACK"
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{
    bookingCode: string;
    serviceName: string;
    depositPaid: boolean;
    whatsappUrl?: string;
  } | null>(null);

  useEffect(() => {
    if (confirmedCode) {
      if (reference) {
        fetch("/api/payments/paystack/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference, bookingCode: confirmedCode }),
        }).catch(() => {});
      }
      setConfirmed({
        bookingCode: confirmedCode,
        serviceName: "Studio Appointment",
        depositPaid: true,
      });
    }
  }, [confirmedCode, reference]);

  const selectedService =
    services.find((s) => s.id === serviceId) || services[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedService) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedService.id,
          customerName,
          email,
          phone,
          preferredDate,
          timeSlot,
          wigDropoffDate: selectedService.requiresWigDropoff
            ? wigDropoffDate
            : undefined,
          notes,
          currency,
          paymentChannel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create booking.");
        setSubmitting(false);
        return;
      }

      if (paymentChannel === "PAYSTACK" && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      if (paymentChannel === "WHATSAPP" && data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      }

      setConfirmed({
        bookingCode: data.booking.bookingCode,
        serviceName: selectedService.name,
        depositPaid: false,
        whatsappUrl: data.whatsappUrl,
      });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmed) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-3xl p-8 space-y-5 text-center">
          <CheckCircle2 className="w-10 h-10 text-[#A67C2E] mx-auto" />
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#A67C2E]">
            Booking {confirmed.bookingCode}
          </p>
          <h1 className="font-serif italic text-3xl text-[#111111]">
            {confirmed.depositPaid
              ? "Appointment Confirmed"
              : "Booking Request Saved"}
          </h1>
          <p className="text-sm text-[#7A756E]">
            We have reserved your request for{" "}
            <span className="font-semibold text-[#111111]">
              {confirmed.serviceName}
            </span>
            . Our concierge team will see you at {settings.studioAddress}.
          </p>
          {confirmed.whatsappUrl && (
            <a
              href={confirmed.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.15em] uppercase"
            >
              <MessageCircle className="w-4 h-4 text-[#C59B48]" />
              Open WhatsApp Confirmation
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="mb-10">
        <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#A67C2E]">
          Studio Concierge
        </span>
        <h1 className="font-serif italic text-4xl sm:text-5xl text-[#111111] mt-2">
          Book Your Appointment
        </h1>
        <p className="text-sm text-[#7A756E] mt-2 max-w-xl">
          Reserve a chair for salon care, drop off a wig for luxury revamp
          restoration, or book your bridal &amp; editorial glam session.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E0DAD0] rounded-3xl p-6 sm:p-8 space-y-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-[0.16em] text-[#111111] mb-2">
              1. Select Service *
            </label>
            <select
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="w-full px-4 py-3.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm font-medium focus:outline-none focus:border-[#111111]"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  [{s.category}] {s.name} —{" "}
                  {formatMoney(s.priceNgn, currency, settings)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A756E] mb-1.5">
                Preferred Date *
              </label>
              <input
                type="date"
                required
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none"
              />
            </div>

            {selectedService?.requiresWigDropoff && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A756E] mb-1.5">
                  Wig Drop-Off Date
                </label>
                <input
                  type="date"
                  value={wigDropoffDate}
                  onChange={(e) => setWigDropoffDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A756E] mb-2">
              Select Time Slot *
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeSlot(slot)}
                  className={`py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                    timeSlot === slot
                      ? "bg-[#111111] text-[#FFFFFF] border-[#111111]"
                      : "bg-[#F5F2EC] text-[#111111] border-[#E0DAD0]"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E0DAD0]">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A756E] mb-1.5">
                Full Name *
              </label>
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A756E] mb-1.5">
                Phone / WhatsApp *
              </label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234 809 000 0000"
                className="w-full px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A756E] mb-1.5">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A756E] mb-1.5">
              Styling / Revamp / Shade Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tell us about your desired curl pattern, custom colour, or bridal look..."
              className="w-full px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none"
            />
          </div>
        </div>

        {/* Booking Summary */}
        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E0DAD0] rounded-3xl p-6 sm:p-8 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-serif italic text-2xl text-[#111111]">
            Reservation Summary
          </h2>

          {selectedService && (
            <div className="p-4 rounded-2xl bg-[#F5F2EC] border border-[#E0DAD0] space-y-2">
              <span className="text-[10px] font-bold tracking-[0.16em] uppercase text-[#A67C2E]">
                {selectedService.category}
              </span>
              <p className="font-semibold text-base text-[#111111]">
                {selectedService.name}
              </p>
              <p className="text-xs text-[#7A756E]">
                Duration: {selectedService.durationMins} minutes
              </p>
              <div className="pt-2 border-t border-[#E0DAD0] flex justify-between text-sm">
                <span className="text-[#7A756E]">Total Service Fee</span>
                <span className="font-bold text-[#111111]">
                  {formatMoney(selectedService.priceNgn, currency, settings)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#7A756E]">Booking Deposit Due</span>
                <span className="font-bold text-[#A67C2E]">
                  {formatMoney(selectedService.depositNgn, currency, settings)}
                </span>
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#111111]">
              Confirm Booking Via
            </p>
            <button
              type="button"
              onClick={() => setPaymentChannel("PAYSTACK")}
              className={`w-full p-3.5 rounded-xl border text-left flex items-center gap-3 ${
                paymentChannel === "PAYSTACK"
                  ? "bg-[#111111] text-[#FFFFFF] border-[#111111]"
                  : "bg-[#F5F2EC] text-[#111111] border-[#E0DAD0]"
              }`}
            >
              <CreditCard className="w-4 h-4 text-[#C59B48]" />
              <span className="text-xs font-semibold">
                Pay Deposit Online (Paystack)
              </span>
            </button>
            <button
              type="button"
              onClick={() => setPaymentChannel("WHATSAPP")}
              className={`w-full p-3.5 rounded-xl border text-left flex items-center gap-3 ${
                paymentChannel === "WHATSAPP"
                  ? "bg-[#111111] text-[#FFFFFF] border-[#111111]"
                  : "bg-[#F5F2EC] text-[#111111] border-[#E0DAD0]"
              }`}
            >
              <MessageCircle className="w-4 h-4 text-[#C59B48]" />
              <span className="text-xs font-semibold">
                Reserve &amp; Confirm on WhatsApp
              </span>
            </button>
          </div>

          {error && (
            <p className="text-xs text-[#B8665A] bg-[#F5F2EC] border border-[#B8665A] rounded-lg p-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#A67C2E] transition-colors disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Confirm Appointment"}
          </button>
        </div>
      </form>
    </div>
  );
}
