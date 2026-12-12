export function isPaystackLiveConfigured(): boolean {
  const key = process.env.PAYSTACK_SECRET_KEY || "";
  return key.startsWith("sk_") && !key.includes("placeholder");
}

export async function initializePaystackTransaction(params: {
  email: string;
  amountNgn: number;
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}): Promise<{
  mode: "live" | "demo";
  authorizationUrl: string;
  reference: string;
}> {
  if (!isPaystackLiveConfigured()) {
    const sep = params.callbackUrl.includes("?") ? "&" : "?";
    return {
      mode: "demo",
      authorizationUrl: `${params.callbackUrl}${sep}reference=${encodeURIComponent(
        params.reference
      )}&demo_paystack=1`,
      reference: params.reference,
    };
  }

  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: Math.round(params.amountNgn * 100), // Paystack expects kobo
      reference: params.reference,
      callback_url: params.callbackUrl,
      metadata: params.metadata ?? {},
    }),
  });

  const data = (await res.json()) as {
    status: boolean;
    message: string;
    data?: { authorization_url: string; reference: string };
  };

  if (!res.ok || !data.status || !data.data) {
    throw new Error(data.message || "Failed to initialize Paystack transaction");
  }

  return {
    mode: "live",
    authorizationUrl: data.data.authorization_url,
    reference: data.data.reference,
  };
}

export async function verifyPaystackTransaction(reference: string): Promise<{
  verified: boolean;
  mode: "live" | "demo";
  amountNgn?: number;
}> {
  if (!isPaystackLiveConfigured()) {
    return { verified: true, mode: "demo" };
  }

  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      },
      cache: "no-store",
    }
  );

  const data = (await res.json()) as {
    status: boolean;
    data?: { status: string; amount: number };
  };

  if (!res.ok || !data.status || !data.data) {
    return { verified: false, mode: "live" };
  }

  return {
    verified: data.data.status === "success",
    mode: "live",
    amountNgn: Math.round(data.data.amount / 100),
  };
}
