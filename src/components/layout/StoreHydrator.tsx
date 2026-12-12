"use client";

import { useEffect } from "react";
import { useShopStore } from "@/store/useShopStore";

export function StoreHydrator() {
  const setSettings = useShopStore((s) => s.setSettings);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.settings) {
          setSettings(data.settings);
        }
      })
      .catch(() => {});
  }, [setSettings]);

  return null;
}
