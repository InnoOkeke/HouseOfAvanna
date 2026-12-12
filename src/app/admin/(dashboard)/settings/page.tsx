"use client";

import { useEffect, useState } from "react";

export default function AdminSettingsPage() {
  const [usdRateNgn, setUsdRateNgn] = useState(1600);
  const [gbpRateNgn, setGbpRateNgn] = useState(2050);
  const [whatsappNumber, setWhatsappNumber] = useState("2348091234567");
  const [freeShippingThresholdNgn, setFreeShippingThresholdNgn] = useState(250000);
  const [localCourierFeeNgn, setLocalCourierFeeNgn] = useState(7500);
  const [nationwideFeeNgn, setNationwideFeeNgn] = useState(15000);
  const [internationalFeeNgn, setInternationalFeeNgn] = useState(65000);
  const [studioAddress, setStudioAddress] = useState("");
  const [studioHours, setStudioHours] = useState("");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) {
          const s = d.settings;
          setUsdRateNgn(s.usdRateNgn);
          setGbpRateNgn(s.gbpRateNgn);
          setWhatsappNumber(s.whatsappNumber);
          setFreeShippingThresholdNgn(s.freeShippingThresholdNgn);
          setLocalCourierFeeNgn(s.localCourierFeeNgn);
          setNationwideFeeNgn(s.nationwideFeeNgn);
          setInternationalFeeNgn(s.internationalFeeNgn);
          setStudioAddress(s.studioAddress);
          setStudioHours(s.studioHours);
        }
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg(null);
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usdRateNgn: Number(usdRateNgn),
        gbpRateNgn: Number(gbpRateNgn),
        whatsappNumber,
        freeShippingThresholdNgn: Number(freeShippingThresholdNgn),
        localCourierFeeNgn: Number(localCourierFeeNgn),
        nationwideFeeNgn: Number(nationwideFeeNgn),
        internationalFeeNgn: Number(internationalFeeNgn),
        studioAddress,
        studioHours,
      }),
    });
    if (res.ok) {
      setSavedMsg("Store settings updated in Neon.");
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#A67C2E]">
          Configuration
        </p>
        <h1 className="font-serif italic text-3xl text-[#111111]">
          Store &amp; Currency Settings
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#7A756E] mb-1">
              1 USD in NGN (₦)
            </label>
            <input
              type="number"
              value={usdRateNgn}
              onChange={(e) => setUsdRateNgn(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#7A756E] mb-1">
              1 GBP in NGN (₦)
            </label>
            <input
              type="number"
              value={gbpRateNgn}
              onChange={(e) => setGbpRateNgn(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#7A756E] mb-1">
              WhatsApp Concierge Number
            </label>
            <input
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#7A756E] mb-1">
              Free Delivery Threshold (₦)
            </label>
            <input
              type="number"
              value={freeShippingThresholdNgn}
              onChange={(e) => setFreeShippingThresholdNgn(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#7A756E] mb-1">
              Lagos Courier Fee (₦)
            </label>
            <input
              type="number"
              value={localCourierFeeNgn}
              onChange={(e) => setLocalCourierFeeNgn(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#7A756E] mb-1">
              Nationwide Fee (₦)
            </label>
            <input
              type="number"
              value={nationwideFeeNgn}
              onChange={(e) => setNationwideFeeNgn(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#7A756E] mb-1">
            Studio Address
          </label>
          <input
            value={studioAddress}
            onChange={(e) => setStudioAddress(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#7A756E] mb-1">
            Opening Hours
          </label>
          <input
            value={studioHours}
            onChange={(e) => setStudioHours(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm"
          />
        </div>

        {savedMsg && <p className="text-xs font-semibold text-[#A67C2E]">{savedMsg}</p>}

        <button
          type="submit"
          className="px-7 py-3 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-wider uppercase"
        >
          Save Settings
        </button>
      </form>
    </div>
  );
}
