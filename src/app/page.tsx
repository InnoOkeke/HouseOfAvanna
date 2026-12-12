import Link from "next/link";
import { Check, Sparkles, ShieldCheck, Truck, Scissors } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { FeaturedShopTabs } from "@/components/home/FeaturedShopTabs";
import { RevampSlider } from "@/components/home/RevampSlider";

export const dynamic = "force-dynamic";

const PILLARS = [
  {
    num: "01",
    title: "Luxury Hair Salon",
    desc: "Silk presses, steam hydration, glueless installs & tension-free protective styling.",
    href: "/services?category=SALON",
  },
  {
    num: "02",
    title: "Wigs & Hair Sales",
    desc: "100% raw & virgin human hair units, double-drawn bundles, and HD lace closures.",
    href: "/shop?dept=hair",
  },
  {
    num: "03",
    title: "Wig Revamp Spa",
    desc: "Deep restorative baths, lace replacement, custom piano colouring & salon restyling.",
    href: "/services?category=REVAMPS",
  },
  {
    num: "04",
    title: "Makeup Artistry",
    desc: "Luminous bridal, soft-glam, and editorial beauty tailored for every complexion.",
    href: "/services?category=MAKEUP",
  },
];

const REVIEWS = [
  {
    quote:
      "My 26-inch Bone Straight HD wig looks like it grows out of my scalp. Zero shedding even after six months.",
    author: "Teniola A.",
    tag: "Royal Bone Straight Wig",
  },
  {
    quote:
      "I dropped off two old matted frontals for a revamp and got back two brand-new silky units in 72 hours.",
    author: "Chidinma O.",
    tag: "Full Luxury Wig Revamp",
  },
  {
    quote:
      "Booked Avanna for my traditional and white wedding glam. Skin looked luminous in every flash photo all night.",
    author: "Zainab K.",
    tag: "Bridal Makeup Experience",
  },
];

export default async function HomePage() {
  let products: Awaited<ReturnType<typeof prisma.product.findMany<{
    include: { variants: true };
  }>>> = [];
  try {
    products = await prisma.product.findMany({
      where: { active: true },
      orderBy: [{ featured: "desc" }, { createdAt: "asc" }],
      include: {
        variants: {
          where: { active: true },
          orderBy: { priceDeltaNgn: "asc" },
        },
      },
    });
  } catch (error) {
    console.error("HomePage Prisma error:", error);
  }

  const serializedProducts = products.map((p) => ({
    ...p,
    department: p.department as "HAIR" | "ACCESSORIES",
  }));

  return (
    <div>
      {/* 1. Editorial Hero */}
      <section className="bg-[#F5F2EC] border-b border-[#E0DAD0]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6 order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-[#FFFFFF] border border-[#E0DAD0] max-w-full">
              <span className="w-2 h-2 rounded-full bg-[#A67C2E] shrink-0" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.1em] sm:tracking-[0.18em] uppercase text-[#111111] leading-snug">
                Luxury Hair Salon · Wigs &amp; Revamps · Makeup Artistry
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-[64px] leading-[1.06] text-[#111111]">
              Crowned in{" "}
              <span className="italic text-[#A67C2E]">effortless</span>{" "}
              radiance.
            </h1>

            <p className="text-base sm:text-lg text-[#7A756E] max-w-xl leading-relaxed">
              Welcome to House of Avanna — where single-donor raw wigs,
              restorative hair revamps, silk salon care, and skin-first makeup
              artistry meet under one roof.
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
              <Link
                href="/shop"
                className="px-8 py-4 rounded-full bg-[#111111] text-[#FFFFFF] text-center text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#A67C2E] transition-colors"
              >
                Shop Hair &amp; Accessories
              </Link>
              <Link
                href="/book"
                className="px-8 py-4 rounded-full bg-[#FFFFFF] border border-[#111111] text-[#111111] text-center text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors"
              >
                Book Salon / Revamp
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#E0DAD0] max-w-lg">
              <div>
                <p className="font-serif italic text-2xl sm:text-3xl text-[#111111]">
                  100%
                </p>
                <p className="text-xs text-[#7A756E]">Raw &amp; Virgin Hair</p>
              </div>
              <div>
                <p className="font-serif italic text-2xl sm:text-3xl text-[#111111]">
                  72h
                </p>
                <p className="text-xs text-[#7A756E]">Wig Revamp Turnaround</p>
              </div>
              <div>
                <p className="font-serif italic text-2xl sm:text-3xl text-[#111111]">
                  Global
                </p>
                <p className="text-xs text-[#7A756E]">NGN · USD · GBP Dispatch</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="relative rounded-3xl overflow-hidden border border-[#E0DAD0] bg-[#ECE7DF] aspect-[4/3] lg:aspect-[5/6]">
              <img
                src="/images/hero-editorial.png"
                alt="House of Avanna luxury hair and editorial soft glam"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-6 sm:right-6 bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-3 sm:p-4 flex items-center justify-between gap-2.5 sm:gap-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold tracking-[0.16em] uppercase text-[#A67C2E]">
                    Featured Unit
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-[#111111] truncate">
                    Royal Bone Straight 13x6 HD
                  </p>
                </div>
                <Link
                  href="/shop/avanna-royal-bone-straight-hd-wig"
                  className="px-3.5 sm:px-4 py-2 rounded-full bg-[#111111] text-[#FFFFFF] text-[10px] sm:text-[11px] font-semibold tracking-[0.12em] uppercase shrink-0"
                >
                  Shop Unit
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Obsidian 4-Pillar Strip */}
      <section className="bg-[#111111] text-[#F5F2EC] border-b border-[#2B2927]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PILLARS.map((pillar) => (
              <Link
                key={pillar.num}
                href={pillar.href}
                className="group bg-[#1C1B1A] border border-[#2B2927] hover:border-[#C59B48] rounded-2xl p-6 flex flex-col justify-between gap-6 transition-colors"
              >
                <div className="space-y-3">
                  <span className="text-xs font-bold tracking-[0.2em] text-[#C59B48]">
                    {pillar.num}
                  </span>
                  <h3 className="font-serif italic text-2xl text-[#FFFFFF] group-hover:text-[#C59B48] transition-colors">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#9E9890] leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
                <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C59B48]">
                  Explore →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. The Avanna Edit (Shop Grid) */}
      <section className="py-16 lg:py-24 bg-[#F5F2EC]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <FeaturedShopTabs products={serializedProducts} />
        </div>
      </section>

      {/* 4. Wig Revamp Spotlight (Obsidian Band with Before/After Slider) */}
      <section className="bg-[#111111] text-[#F5F2EC] py-16 lg:py-24 border-y border-[#2B2927]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#1C1B1A] border border-[#C59B48] text-[#C59B48] text-[10px] font-bold tracking-[0.2em] uppercase">
              Signature Wig Revamps
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#FFFFFF] leading-tight">
              Don&apos;t replace a luxury wig—
              <span className="italic text-[#C59B48]">revive it.</span>
            </h2>
            <p className="text-base text-[#9E9890] leading-relaxed max-w-xl">
              From tangled, dry, and lifted lace to mirror-glossy salon finish.
              Drop off your unit in-studio or ship it to us for deep protein
              hydration, lace replacement, custom toning, and precision styling.
            </p>
            <ul className="space-y-3 text-sm text-[#F5F2EC]">
              {[
                "Deep cuticle detox, steam mask & moisture seal",
                "Custom piano highlights, jet-black revival & toning",
                "Torn HD closure/frontal replacement & elastic band refit",
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#C59B48] text-[#111111] flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" />
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/book?category=REVAMPS"
                className="px-7 py-3.5 rounded-full bg-[#C59B48] text-[#111111] text-xs font-bold tracking-[0.16em] uppercase hover:bg-[#FFFFFF] transition-colors"
              >
                Book a Wig Revamp
              </Link>
              <Link
                href="/services?category=REVAMPS"
                className="px-7 py-3.5 rounded-full border border-[#2B2927] text-[#FFFFFF] text-xs font-semibold tracking-[0.16em] uppercase hover:border-[#C59B48] transition-colors"
              >
                See Revamp Pricing
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <RevampSlider />
          </div>
        </div>
      </section>

      {/* 5. Makeup & Salon Editorial Split */}
      <section className="py-16 lg:py-24 bg-[#F5F2EC]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          <div className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-3xl overflow-hidden flex flex-col">
            <div className="aspect-[16/11] bg-[#111111] overflow-hidden">
              <img
                src="/images/service-makeup.png"
                alt="Avanna Makeup Artistry"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-5">
              <div>
                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#B8665A]">
                  Bridal · Editorial · Soft Glam
                </span>
                <h3 className="font-serif italic text-3xl text-[#111111] mt-2">
                  Makeup Artistry
                </h3>
                <p className="text-sm text-[#7A756E] mt-2 leading-relaxed">
                  Skin-first complexion work calibrated for natural daylight and
                  evening flash. Studio appointments and private bridal suites.
                </p>
              </div>
              <Link
                href="/services?category=MAKEUP"
                className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.15em] uppercase hover:bg-[#A67C2E] transition-colors self-start"
              >
                Explore Makeup Menu
              </Link>
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-3xl overflow-hidden flex flex-col">
            <div className="aspect-[16/11] bg-[#ECE7DF] overflow-hidden">
              <img
                src="/images/service-salon.png"
                alt="House of Avanna Salon"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-5">
              <div>
                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#A67C2E]">
                  Silk Press · Installs · Protective Care
                </span>
                <h3 className="font-serif italic text-3xl text-[#111111] mt-2">
                  The Beauty Salon
                </h3>
                <p className="text-sm text-[#7A756E] mt-2 leading-relaxed">
                  A serene, private-chair experience focused on scalp health,
                  seamless HD frontal melts, and effortless silk finishes.
                </p>
              </div>
              <Link
                href="/services?category=SALON"
                className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.15em] uppercase hover:bg-[#A67C2E] transition-colors self-start"
              >
                Explore Salon Services
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Trust Strip + Client Reviews */}
      <section className="py-14 bg-[#FFFFFF] border-t border-[#E0DAD0]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pb-12 border-b border-[#E0DAD0]">
            {[
              { icon: ShieldCheck, title: "100% Authentic Raw Hair", sub: "Single-donor cuticles, zero synthetic mix" },
              { icon: Scissors, title: "Salon-Prepped Units", sub: "Pre-plucked & ready to wear out the box" },
              { icon: Sparkles, title: "72-Hour Revamp Care", sub: "Trackable drop-off & restoration ritual" },
              { icon: Truck, title: "Worldwide Dispatch", sub: "Lagos pickup, express & DHL global" },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#F5F2EC] border border-[#E0DAD0] flex items-center justify-center shrink-0">
                  <item.icon className="w-4 h-4 text-[#A67C2E]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#111111]">{item.title}</p>
                  <p className="text-xs text-[#7A756E] mt-0.5">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {REVIEWS.map((r) => (
              <div
                key={r.author}
                className="bg-[#F5F2EC] border border-[#E0DAD0] rounded-2xl p-6 flex flex-col justify-between gap-4"
              >
                <p className="text-sm text-[#111111] leading-relaxed">
                  &ldquo;{r.quote}&rdquo;
                </p>
                <div className="pt-3 border-t border-[#E0DAD0] flex items-center justify-between text-xs">
                  <span className="font-bold text-[#111111]">{r.author}</span>
                  <span className="text-[#A67C2E] font-medium">{r.tag}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
