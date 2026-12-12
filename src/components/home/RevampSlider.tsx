"use client";

import { useState } from "react";
import { MoveHorizontal } from "lucide-react";

export function RevampSlider() {
  const [position, setPosition] = useState(52);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/5] w-full max-w-md mx-auto rounded-2xl overflow-hidden border border-[#2B2927] bg-[#1C1B1A] select-none">
        {/* After Image (Base) */}
        <img
          src="/images/revamp-after.png"
          alt="After House of Avanna luxury wig revamp"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Before Image (Clipped cleanly pixel-for-pixel) */}
        <img
          src="/images/revamp-before.png"
          alt="Before wig revamp — dry and tangled"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        />

        {/* Divider Line & Handle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-[#C59B48] pointer-events-none"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#111111] border-2 border-[#C59B48] text-[#C59B48] flex items-center justify-center">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>

        {/* Corner Labels */}
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#111111] text-[#F5F2EC] text-[10px] font-bold tracking-[0.16em] uppercase border border-[#2B2927]">
          Before
        </span>
        <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#C59B48] text-[#111111] text-[10px] font-bold tracking-[0.16em] uppercase">
          After Revamp
        </span>

        {/* Invisible Range Input */}
        <input
          type="range"
          min={10}
          max={90}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="Compare before and after wig revamp"
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
        />
      </div>

      <p className="text-center text-xs text-[#9E9890]">
        Drag slider to inspect spa conditioning, knot restoration &amp; salon blowout
      </p>
    </div>
  );
}
