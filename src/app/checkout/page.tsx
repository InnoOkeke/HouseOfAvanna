"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, CreditCard, MessageCircle, ShoppingBag } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { formatMoney } from "@/lib/currency";

type DeliveryOption =
  | "SALON_PICKUP"
  | "LOCAL_COURIER"
  | "EXPRESS_NATIONWIDE"
  | "INTERNATIONAL";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, currency, settings, clearCart } = useShopStore();

  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("Lagos");
  const [state, setState] = useState("Lagos");
  const [country, setCountry] = useState("Nigeria");
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryOption>("LOCAL_COURIER");
  const [paymentChannel, setPaymentChannel] = useState<"PAYSTACK" | "WHATSAPP">(
    "PAYSTACK"
  );
  const [notes, setNotes] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountPercent: number;
    discountNgn: number;
  } | null>(null);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subtotalNgn = items.reduce(
    (sum, item) => sum + item.unitPriceNgn * item.quantity,
    0
  );

  let shippingNgn = 0;
  if (deliveryMethod === "LOCAL_COURIER") {
    shippingNgn =
      subtotalNgn >= settings.freeShippingThresholdNgn
        ? 0
        : settings.localCourierFeeNgn;
  } else if (deliveryMethod === "EXPRESS_NATIONWIDE") {
    shippingNgn =
      subtotalNgn >= settings.freeShippingThresholdNgn
        ? 0
        : settings.nationwideFeeNgn;
  } else if (deliveryMethod === "INTERNATIONAL") {
    shippingNgn = settings.internationalFeeNgn;
  }

  const discountNgn = appliedPromo?.discountNgn ?? 0;
  const totalNgn = Math.max(0, subtotalNgn - discountNgn + shippingNgn);

  async function applyPromo() {
    if (!promoInput.trim()) return;
    setPromoMsg(null);
    const res = await fetch("/api/promos/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: promoInput, subtotalNgn }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAppliedPromo(null);
      setPromoMsg(data.error || "Invalid code");
    } else {
      setAppliedPromo(data);
      setPromoMsg(`${data.code} applied (${data.discountPercent}% off)`);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          email,
          phone,
          shippingAddress:
            deliveryMethod === "SALON_PICKUP" && !shippingAddress.trim()
              ? settings.studioAddress
              : shippingAddress,
          city,
          state,
          country,
          deliveryMethod,
          currency,
          paymentChannel,
          promoCode: appliedPromo?.code,
          notes,
          items: items.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Checkout failed. Please check your details.");
        setSubmitting(false);
        return;
      }

      clearCart();

      if (paymentChannel === "PAYSTACK" && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      if (paymentChannel === "WHATSAPP" && data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
        router.push(data.receiptUrl || `/orders/${data.order.orderNumber}`);
        return;
      }

      router.push(`/orders/${data.order.orderNumber}`);
    } catch {
      setError("Network error while placing order.");
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#FFFFFF] border border-[#E0DAD0] flex items-center justify-center">
          <ShoppingBag className="w-6 h-6 text-[#7A756E]" />
        </div>
        <h1 className="font-serif italic text-4xl text-[#111111]">
          Your bag is empty
        </h1>
        <p className="text-sm text-[#7A756E]">
          Add luxury wigs, raw bundles, or silk accessories before checking out.
        </p>
        <Link
          href="/shop"
          className="inline-block px-8 py-3.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.16em] uppercase"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="mb-10">
        <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#A67C2E]">
          Avanna Concierge Checkout
        </span>
        <h1 className="font-serif italic text-4xl sm:text-5xl text-[#111111] mt-2">
          Complete Your Order
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left Form */}
        <div className="lg:col-span-7 space-y-6">
          {/* Contact & Shipping */}
          <div className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-6 space-y-4">
            <h2 className="font-serif italic text-2xl text-[#111111]">
              1. Contact &amp; Shipping Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A756E] mb-1.5">
                  Full Name *
                </label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Amaka Okafor"
                  className="w-full px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none focus:border-[#111111]"
                />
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
                  placeholder="amaka@example.com"
                  className="w-full px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none focus:border-[#111111]"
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
                  className="w-full px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A756E] mb-1.5">
                  Country *
                </label>
                <input
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A756E] mb-1.5">
                Street Address *
              </label>
              <input
                required={deliveryMethod !== "SALON_PICKUP"}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="House number, street & landmark"
                className="w-full px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A756E] mb-1.5">
                  City *
                </label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A756E] mb-1.5">
                  State / Region *
                </label>
                <input
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>
          </div>

          {/* Delivery Method */}
          <div className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-6 space-y-4">
            <h2 className="font-serif italic text-2xl text-[#111111]">
              2. Delivery Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: "SALON_PICKUP" as const,
                  title: "Salon Pickup (Lekki)",
                  sub: "Ready in 4 hours",
                  fee: 0,
                },
                {
                  id: "LOCAL_COURIER" as const,
                  title: "Lagos Same/Next-Day",
                  sub: "Insured dispatch rider",
                  fee:
                    subtotalNgn >= settings.freeShippingThresholdNgn
                      ? 0
                      : settings.localCourierFeeNgn,
                },
                {
                  id: "EXPRESS_NATIONWIDE" as const,
                  title: "Nationwide Express",
                  sub: "2–4 business days (DHL/GIG)",
                  fee:
                    subtotalNgn >= settings.freeShippingThresholdNgn
                      ? 0
                      : settings.nationwideFeeNgn,
                },
                {
                  id: "INTERNATIONAL" as const,
                  title: "International DHL",
                  sub: "UK, US, Europe & Canada",
                  fee: settings.internationalFeeNgn,
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDeliveryMethod(opt.id)}
                  className={`p-4 rounded-xl border text-left transition-colors ${
                    deliveryMethod === opt.id
                      ? "bg-[#111111] text-[#FFFFFF] border-[#111111]"
                      : "bg-[#F5F2EC] text-[#111111] border-[#E0DAD0]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{opt.title}</span>
                    <span className="text-xs font-bold text-[#C59B48]">
                      {opt.fee === 0
                        ? "Free"
                        : formatMoney(opt.fee, currency, settings)}
                    </span>
                  </div>
                  <p
                    className={`text-xs mt-1 ${
                      deliveryMethod === opt.id
                        ? "text-[#9E9890]"
                        : "text-[#7A756E]"
                    }`}
                  >
                    {opt.sub}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Payment Channel */}
          <div className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-6 space-y-4">
            <h2 className="font-serif italic text-2xl text-[#111111]">
              3. Payment Option
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentChannel("PAYSTACK")}
                className={`p-4 rounded-xl border text-left flex items-start gap-3 ${
                  paymentChannel === "PAYSTACK"
                    ? "bg-[#111111] text-[#FFFFFF] border-[#111111]"
                    : "bg-[#F5F2EC] text-[#111111] border-[#E0DAD0]"
                }`}
              >
                <CreditCard className="w-5 h-5 text-[#C59B48] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold">Pay Online (Paystack)</p>
                  <p
                    className={`text-xs mt-0.5 ${
                      paymentChannel === "PAYSTACK"
                        ? "text-[#9E9890]"
                        : "text-[#7A756E]"
                    }`}
                  >
                    Cards, Bank Transfer &amp; USSD
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentChannel("WHATSAPP")}
                className={`p-4 rounded-xl border text-left flex items-start gap-3 ${
                  paymentChannel === "WHATSAPP"
                    ? "bg-[#111111] text-[#FFFFFF] border-[#111111]"
                    : "bg-[#F5F2EC] text-[#111111] border-[#E0DAD0]"
                }`}
              >
                <MessageCircle className="w-5 h-5 text-[#C59B48] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold">WhatsApp Concierge</p>
                  <p
                    className={`text-xs mt-0.5 ${
                      paymentChannel === "WHATSAPP"
                        ? "text-[#9E9890]"
                        : "text-[#7A756E]"
                    }`}
                  >
                    Confirm order directly with stylist
                  </p>
                </div>
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A756E] mb-1.5">
                Order Notes (Cap Size / Custom Parting)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional: center part, medium cap, gift note..."
                className="w-full px-4 py-3 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>
          </div>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-serif italic text-2xl text-[#111111]">
            Order Summary
          </h2>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div
                key={item.variantId}
                className="flex items-center justify-between gap-3 pb-3 border-b border-[#E0DAD0]/70"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-14 h-16 rounded-lg object-cover bg-[#ECE7DF] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#111111] truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#7A756E]">
                      {item.variantLabel} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#111111] shrink-0">
                  {formatMoney(
                    item.unitPriceNgn * item.quantity,
                    currency,
                    settings
                  )}
                </span>
              </div>
            ))}
          </div>

          {/* Promo Code */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (e.g. AVANNA10)"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-xs uppercase focus:outline-none"
              />
              <button
                type="button"
                onClick={applyPromo}
                className="px-4 py-2.5 rounded-xl bg-[#111111] text-[#FFFFFF] text-xs font-semibold uppercase tracking-wider"
              >
                Apply
              </button>
            </div>
            {promoMsg && (
              <p className="text-xs text-[#A67C2E] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {promoMsg}
              </p>
            )}
          </div>

          {/* Totals */}
          <div className="space-y-2 pt-3 border-t border-[#E0DAD0] text-sm">
            <div className="flex justify-between text-[#7A756E]">
              <span>Subtotal</span>
              <span>{formatMoney(subtotalNgn, currency, settings)}</span>
            </div>
            {discountNgn > 0 && (
              <div className="flex justify-between text-[#A67C2E] font-medium">
                <span>Promo ({appliedPromo?.code})</span>
                <span>−{formatMoney(discountNgn, currency, settings)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#7A756E]">
              <span>Delivery</span>
              <span>
                {shippingNgn === 0
                  ? "Complimentary"
                  : formatMoney(shippingNgn, currency, settings)}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-[#E0DAD0]">
              <span className="font-semibold text-[#111111]">
                Total ({currency})
              </span>
              <span className="font-serif text-3xl text-[#111111]">
                {formatMoney(totalNgn, currency, settings)}
              </span>
            </div>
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
            {submitting
              ? "Processing Order..."
              : paymentChannel === "PAYSTACK"
              ? `Pay ${formatMoney(totalNgn, currency, settings)}`
              : "Place Order via WhatsApp"}
          </button>
        </div>
      </form>
    </div>
  );
}
