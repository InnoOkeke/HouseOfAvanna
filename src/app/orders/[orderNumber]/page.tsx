"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { CheckCircle2, Clock } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { formatMoney, CurrencyCode } from "@/lib/currency";

interface OrderReceipt {
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  deliveryMethod: string;
  currency: CurrencyCode;
  subtotalNgn: number;
  shippingNgn: number;
  discountNgn: number;
  totalNgn: number;
  paymentChannel: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  items: {
    id: string;
    productName: string;
    variantLabel: string;
    unitPriceNgn: number;
    quantity: number;
    imageUrl: string;
  }[];
}

export default function OrderReceiptPage() {
  const params = useParams<{ orderNumber: string }>();
  const searchParams = useSearchParams();
  const { settings } = useShopStore();
  const [order, setOrder] = useState<OrderReceipt | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);

  const reference = searchParams.get("reference") || searchParams.get("trxref");

  useEffect(() => {
    async function load() {
      try {
        if (reference) {
          setVerifying(true);
          await fetch("/api/payments/paystack/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              reference,
              orderNumber: params.orderNumber,
            }),
          });
        }
        const res = await fetch(`/api/orders/${params.orderNumber}`);
        if (res.ok) {
          const data = await res.json();
          setOrder(data.order);
        }
      } finally {
        setVerifying(false);
        setLoading(false);
      }
    }
    load();
  }, [params.orderNumber, reference]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center text-sm text-[#7A756E]">
        {verifying ? "Verifying payment..." : "Loading order receipt..."}
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif italic text-3xl">Order Not Found</h1>
        <Link
          href="/shop"
          className="inline-block px-6 py-3 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold uppercase tracking-wider"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const paid = order.paymentStatus === "PAID";

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
      <div className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-3xl p-6 sm:p-10 space-y-6">
        <div className="flex items-center gap-3">
          {paid ? (
            <CheckCircle2 className="w-8 h-8 text-[#A67C2E]" />
          ) : (
            <Clock className="w-8 h-8 text-[#A67C2E]" />
          )}
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#A67C2E]">
              Order {order.orderNumber}
            </p>
            <h1 className="font-serif italic text-3xl text-[#111111]">
              {paid ? "Payment Confirmed" : "Order Received"}
            </h1>
          </div>
        </div>

        <p className="text-sm text-[#7A756E]">
          Thank you, <span className="text-[#111111] font-semibold">{order.customerName}</span>.{" "}
          {paid
            ? "Your payment has been verified and our studio team is preparing your items."
            : "Your order has been logged. If you selected WhatsApp Concierge, complete confirmation directly in your WhatsApp chat."}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-[#F5F2EC] border border-[#E0DAD0] text-xs">
          <div>
            <span className="block text-[#7A756E] uppercase text-[10px]">
              Payment Status
            </span>
            <span className="font-bold text-[#111111]">{order.paymentStatus}</span>
          </div>
          <div>
            <span className="block text-[#7A756E] uppercase text-[10px]">
              Fulfillment
            </span>
            <span className="font-bold text-[#111111]">
              {order.fulfillmentStatus.replaceAll("_", " ")}
            </span>
          </div>
          <div>
            <span className="block text-[#7A756E] uppercase text-[10px]">
              Delivery
            </span>
            <span className="font-bold text-[#111111]">
              {order.deliveryMethod.replaceAll("_", " ")}
            </span>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 py-2 border-b border-[#E0DAD0]"
            >
              <div className="flex items-center gap-3">
                <img
                  src={item.imageUrl}
                  alt={item.productName}
                  className="w-12 h-14 rounded-lg object-cover bg-[#ECE7DF]"
                />
                <div>
                  <p className="text-sm font-medium text-[#111111]">
                    {item.productName}
                  </p>
                  <p className="text-xs text-[#7A756E]">
                    {item.variantLabel} × {item.quantity}
                  </p>
                </div>
              </div>
              <span className="text-sm font-semibold">
                {formatMoney(
                  item.unitPriceNgn * item.quantity,
                  order.currency,
                  settings
                )}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-baseline justify-between pt-2">
          <span className="font-semibold text-[#111111]">Total</span>
          <span className="font-serif text-3xl text-[#111111]">
            {formatMoney(order.totalNgn, order.currency, settings)}
          </span>
        </div>

        <div className="pt-4 flex flex-wrap gap-3">
          <Link
            href="/shop"
            className="px-7 py-3 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.15em] uppercase"
          >
            Continue Shopping
          </Link>
          <Link
            href="/"
            className="px-7 py-3 rounded-full border border-[#E0DAD0] text-[#111111] text-xs font-semibold tracking-[0.15em] uppercase"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
