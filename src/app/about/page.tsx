import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#A67C2E]">
            The Maison Story
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#111111] leading-tight">
            Where beauty feels{" "}
            <span className="italic text-[#A67C2E]">calm, intentional</span>,
            and enduring.
          </h1>
          <p className="text-base text-[#7A756E] leading-relaxed">
            House of Avanna was founded on a simple standard: luxury hair and
            beauty shouldn&apos;t require compromise. Our three overlapping
            circles represent our three crafts working in harmony—the Hair
            Salon, Raw Hair &amp; Wig Revamps, and Skin-First Makeup Artistry.
          </p>
          <p className="text-base text-[#7A756E] leading-relaxed">
            Every wig unit is hand-checked for cuticle alignment and natural
            density; every revamp uses salon-grade restorative proteins; and
            every silk care accessory is built to preserve your crown long
            after you leave our chair.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="px-7 py-3.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.16em] uppercase"
            >
              Shop the Collection
            </Link>
            <Link
              href="/book"
              className="px-7 py-3.5 rounded-full border border-[#111111] text-[#111111] text-xs font-semibold tracking-[0.16em] uppercase"
            >
              Visit the Studio
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-3xl overflow-hidden border border-[#E0DAD0] aspect-[4/5] bg-[#ECE7DF]">
            <img
              src="/images/service-salon.png"
              alt="House of Avanna salon interior"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
