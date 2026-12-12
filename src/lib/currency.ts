export type CurrencyCode = "NGN" | "USD" | "GBP";

export interface CurrencyRates {
  usdRateNgn: number;
  gbpRateNgn: number;
}

export const DEFAULT_RATES: CurrencyRates = {
  usdRateNgn: 1600,
  gbpRateNgn: 2050,
};

export function convertFromNgn(
  amountNgn: number,
  currency: CurrencyCode,
  rates: CurrencyRates = DEFAULT_RATES
): number {
  if (currency === "USD") {
    return amountNgn / Math.max(1, rates.usdRateNgn);
  }
  if (currency === "GBP") {
    return amountNgn / Math.max(1, rates.gbpRateNgn);
  }
  return amountNgn;
}

export function formatMoney(
  amountNgn: number,
  currency: CurrencyCode = "NGN",
  rates: CurrencyRates = DEFAULT_RATES
): string {
  const converted = convertFromNgn(amountNgn, currency, rates);

  if (currency === "NGN") {
    return `₦${Math.round(converted).toLocaleString("en-NG")}`;
  }
  if (currency === "USD") {
    return `$${Math.round(converted).toLocaleString("en-US")}`;
  }
  return `£${Math.round(converted).toLocaleString("en-GB")}`;
}

export function getExchangeRate(
  currency: CurrencyCode,
  rates: CurrencyRates = DEFAULT_RATES
): number {
  if (currency === "USD") return rates.usdRateNgn;
  if (currency === "GBP") return rates.gbpRateNgn;
  return 1;
}
