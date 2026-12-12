import { CurrencyCode, CurrencyRates, formatMoney } from "./currency";

export function cleanWhatsAppNumber(raw: string): string {
  return raw.replace(/[^\d]/g, "");
}

export function buildProductInquiryWhatsAppUrl(params: {
  whatsappNumber: string;
  productName: string;
  variantLabel?: string;
  priceNgn: number;
  currency: CurrencyCode;
  rates: CurrencyRates;
}): string {
  const num = cleanWhatsAppNumber(params.whatsappNumber);
  const variant = params.variantLabel ? ` (${params.variantLabel})` : "";
  const price = formatMoney(params.priceNgn, params.currency, params.rates);
  const text = `Hello House of Avanna! I'd like to inquire about *${params.productName}*${variant} listed at ${price}.`;
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}

export function buildOrderWhatsAppUrl(params: {
  whatsappNumber: string;
  orderNumber: string;
  customerName: string;
  items: { productName: string; variantLabel: string; quantity: number; unitPriceNgn: number }[];
  totalNgn: number;
  deliveryMethod: string;
  currency: CurrencyCode;
  rates: CurrencyRates;
}): string {
  const num = cleanWhatsAppNumber(params.whatsappNumber);
  const lines = params.items
    .map(
      (i) =>
        `• ${i.quantity}x ${i.productName} (${i.variantLabel}) — ${formatMoney(
          i.unitPriceNgn * i.quantity,
          params.currency,
          params.rates
        )}`
    )
    .join("\n");

  const text = [
    `Hello House of Avanna! I just placed order *${params.orderNumber}*.`,
    ``,
    `Name: ${params.customerName}`,
    `Delivery: ${params.deliveryMethod.replaceAll("_", " ")}`,
    ``,
    `Items:`,
    lines,
    ``,
    `Total: *${formatMoney(params.totalNgn, params.currency, params.rates)}*`,
    `Please share payment/pickup details to confirm my order.`,
  ].join("\n");

  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}

export function buildBookingWhatsAppUrl(params: {
  whatsappNumber: string;
  bookingCode: string;
  customerName: string;
  serviceName: string;
  preferredDate: string;
  timeSlot: string;
  depositNgn: number;
  currency: CurrencyCode;
  rates: CurrencyRates;
}): string {
  const num = cleanWhatsAppNumber(params.whatsappNumber);
  const text = [
    `Hello House of Avanna! I'd like to confirm my booking *${params.bookingCode}*.`,
    ``,
    `Name: ${params.customerName}`,
    `Service: ${params.serviceName}`,
    `Date & Time: ${params.preferredDate} at ${params.timeSlot}`,
    `Deposit: ${formatMoney(params.depositNgn, params.currency, params.rates)}`,
  ].join("\n");

  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}
