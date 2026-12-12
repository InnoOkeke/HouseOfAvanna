import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (
    process.env.ADMIN_SEED_EMAIL || "admin@houseofavanna.com"
  ).trim().toLowerCase();
  const adminPassword =
    process.env.ADMIN_SEED_PASSWORD || "change-me-before-production";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { name: "Avanna Studio Admin", passwordHash },
    create: {
      email: adminEmail,
      name: "Avanna Studio Admin",
      passwordHash,
    },
  });

  await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      usdRateNgn: 1600,
      gbpRateNgn: 2050,
      whatsappNumber: "2348091234567",
      freeShippingThresholdNgn: 250000,
      localCourierFeeNgn: 7500,
      nationwideFeeNgn: 15000,
      internationalFeeNgn: 65000,
      studioAddress: "14 Admiralty Way, Lekki Phase 1, Lagos",
      studioHours: "Tue – Sat: 9:00 AM – 7:00 PM · Sun: 12:00 PM – 6:00 PM",
      instagramHandle: "@houseofavanna",
    },
  });

  const promos = [
    { code: "AVANNA10", discountPercent: 10, minOrderNgn: 0, active: true },
    { code: "WELCOME15", discountPercent: 15, minOrderNgn: 150000, active: true },
  ];
  for (const promo of promos) {
    await prisma.promoCode.upsert({
      where: { code: promo.code },
      update: promo,
      create: promo,
    });
  }

  const careHair =
    "Detangle gently from ends upward using a wide-tooth comb. Cleanse with sulfate-free moisture wash and air dry flat. Always apply heat protectant before thermal styling.";
  const careAccessory =
    "Spot clean or hand wash gently in cool water with mild silk cleanser. Air dry away from direct heat and store in your Avanna dust bag.";

  const products = [
    {
      slug: "avanna-royal-bone-straight-hd-wig",
      name: "Avanna Royal Bone Straight 13x6 HD Wig",
      department: "HAIR" as const,
      category: "WIGS" as const,
      shortDescription: "Silky single-donor raw straight hair on undetectable 13x6 HD film lace.",
      description:
        "Crafted from 100% unprocessed raw virgin hair, our signature Bone Straight unit delivers glass-like movement from root to tip. Pre-plucked hairline, bleached micro-knots, and an adjustable glueless elastic band let you wear it effortlessly straight out of the box.",
      careRitual: careHair,
      texture: "Bone Straight",
      laceType: "13x6 HD Lace",
      badge: "Bestseller",
      basePriceNgn: 285000,
      images: ["/images/wig-bone-straight.png", "/images/hero-editorial.png"],
      featured: true,
      variants: [
        { sku: "AVN-BS-18-180", label: '18" · 180% Density · 13x6 HD', lengthInches: 18, density: "180%", laceSize: "13x6 HD", color: "Natural Jet Black", priceDeltaNgn: 0, stockCount: 8 },
        { sku: "AVN-BS-22-200", label: '22" · 200% Density · 13x6 HD', lengthInches: 22, density: "200%", laceSize: "13x6 HD", color: "Natural Jet Black", priceDeltaNgn: 65000, stockCount: 6 },
        { sku: "AVN-BS-26-250", label: '26" · 250% Density · 13x6 HD', lengthInches: 26, density: "250%", laceSize: "13x6 HD", color: "Natural Jet Black", priceDeltaNgn: 135000, stockCount: 4 },
        { sku: "AVN-BS-30-250", label: '30" · 250% Density · 13x6 HD', lengthInches: 30, density: "250%", laceSize: "13x6 HD", color: "Natural Jet Black", priceDeltaNgn: 195000, stockCount: 3 },
      ],
    },
    {
      slug: "velvet-body-wave-raw-bundles",
      name: "Velvet Body Wave Raw Bundles (3-Piece Set)",
      department: "HAIR" as const,
      category: "BUNDLES" as const,
      shortDescription: "Three full-cuticle double-drawn bundles with bouncy, hold-all-day body wave.",
      description:
        "Thick from weft to ends with zero filler strands. Our Velvet Body Wave raw bundles hold sculpted curls effortlessly, lift cleanly to honey or champagne blonde, and remain silky through years of wear and revamps.",
      careRitual: careHair,
      texture: "Body Wave",
      laceType: "Raw Weft Bundles",
      badge: "Raw Virgin",
      basePriceNgn: 195000,
      images: ["/images/bundles-raw-virgin.png", "/images/wig-body-wave.png"],
      featured: true,
      variants: [
        { sku: "AVN-BW-161820", label: '16" 18" 20" (3 Bundles)', lengthInches: 20, density: "Double Drawn", laceSize: "3pc Set", color: "Natural 1B", priceDeltaNgn: 0, stockCount: 12 },
        { sku: "AVN-BW-202224", label: '20" 22" 24" (3 Bundles)', lengthInches: 24, density: "Double Drawn", laceSize: "3pc Set", color: "Natural 1B", priceDeltaNgn: 55000, stockCount: 9 },
        { sku: "AVN-BW-242628", label: '24" 26" 28" (3 Bundles)', lengthInches: 28, density: "Double Drawn", laceSize: "3pc Set", color: "Natural 1B", priceDeltaNgn: 110000, stockCount: 5 },
      ],
    },
    {
      slug: "lagos-silk-deep-wave-glueless-wig",
      name: "Lagos Silk Deep Wave Glueless Wig",
      department: "HAIR" as const,
      category: "WIGS" as const,
      shortDescription: "Defined, frizz-free deep curls on breathable 5x5 HD glueless closure lace.",
      description:
        "Built for effortless elegance in warm climates. Simply mist with water and leave-in conditioner to awaken soft, glossy S-pattern curls. Pre-cut ear-contour cap with removable elastic security band.",
      careRitual: careHair,
      texture: "Deep Wave",
      laceType: "5x5 HD Glueless",
      badge: "Glueless",
      basePriceNgn: 245000,
      images: ["/images/wig-deep-wave.png"],
      featured: true,
      variants: [
        { sku: "AVN-DW-16-180", label: '16" · 180% Density · 5x5 HD', lengthInches: 16, density: "180%", laceSize: "5x5 HD", color: "Natural 1B", priceDeltaNgn: 0, stockCount: 7 },
        { sku: "AVN-DW-20-200", label: '20" · 200% Density · 5x5 HD', lengthInches: 20, density: "200%", laceSize: "5x5 HD", color: "Natural 1B", priceDeltaNgn: 50000, stockCount: 5 },
        { sku: "AVN-DW-24-250", label: '24" · 250% Density · 13x4 HD', lengthInches: 24, density: "250%", laceSize: "13x4 HD", color: "Natural 1B", priceDeltaNgn: 105000, stockCount: 4 },
      ],
    },
    {
      slug: "champagne-piano-highlight-wig",
      name: "Champagne Piano Highlight Straight Wig",
      department: "HAIR" as const,
      category: "WIGS" as const,
      shortDescription: "Custom salon-toned espresso & champagne blonde ribbons on 13x4 HD lace.",
      description:
        "Hand-colored in-house by our Avanna master colorists using bond-building toning rituals so the cuticle stays velvety soft. Deep dimensional espresso base blended with warm champagne blonde streaks.",
      careRitual: careHair,
      texture: "Bone Straight",
      laceType: "13x4 HD Lace",
      badge: "Studio Color",
      basePriceNgn: 315000,
      images: ["/images/wig-piano-highlight.png"],
      featured: true,
      variants: [
        { sku: "AVN-PN-18-200", label: '18" · 200% Density · 13x4 HD', lengthInches: 18, density: "200%", laceSize: "13x4 HD", color: "Espresso / Champagne #4/27", priceDeltaNgn: 0, stockCount: 5 },
        { sku: "AVN-PN-22-200", label: '22" · 200% Density · 13x4 HD', lengthInches: 22, density: "200%", laceSize: "13x4 HD", color: "Espresso / Champagne #4/27", priceDeltaNgn: 60000, stockCount: 4 },
        { sku: "AVN-PN-26-250", label: '26" · 250% Density · 13x6 HD', lengthInches: 26, density: "250%", laceSize: "13x6 HD", color: "Espresso / Champagne #4/27", priceDeltaNgn: 120000, stockCount: 3 },
      ],
    },
    {
      slug: "natural-kinky-straight-5x5-wig",
      name: "Natural Kinky Straight 5x5 HD Wig",
      department: "HAIR" as const,
      category: "WIGS" as const,
      shortDescription: "Realistic silk-press blowout texture that mimics freshly pressed natural hair.",
      description:
        "Our most-requested everyday luxury unit. Soft yaki-blowout texture blends invisibly with natural hairlines, holds lush volume without heaviness, and styles effortlessly with a ceramic hot comb.",
      careRitual: careHair,
      texture: "Kinky Straight",
      laceType: "5x5 HD Glueless",
      badge: "New",
      basePriceNgn: 225000,
      images: ["/images/wig-kinky-straight.png"],
      featured: false,
      variants: [
        { sku: "AVN-KS-16-180", label: '16" · 180% Density · 5x5 HD', lengthInches: 16, density: "180%", laceSize: "5x5 HD", color: "Off Black 1B", priceDeltaNgn: 0, stockCount: 8 },
        { sku: "AVN-KS-20-200", label: '20" · 200% Density · 5x5 HD', lengthInches: 20, density: "200%", laceSize: "5x5 HD", color: "Off Black 1B", priceDeltaNgn: 45000, stockCount: 6 },
        { sku: "AVN-KS-24-200", label: '24" · 200% Density · 13x4 HD', lengthInches: 24, density: "200%", laceSize: "13x4 HD", color: "Off Black 1B", priceDeltaNgn: 85000, stockCount: 4 },
      ],
    },
    {
      slug: "raw-cambodian-5x5-hd-closure",
      name: "Raw Cambodian 5x5 HD Lace Closure",
      department: "HAIR" as const,
      category: "CLOSURES_FRONTALS" as const,
      shortDescription: "Ultra-thin Swiss HD film closure with pre-plucked baby hairs & true scalp melt.",
      description:
        "Designed to pair seamlessly with our Velvet Body Wave or Royal Straight bundles, or for custom lace replacement revamps. Invisible knots melt effortlessly into every skin tone.",
      careRitual: careHair,
      texture: "Body Wave",
      laceType: "5x5 HD Lace",
      badge: null,
      basePriceNgn: 85000,
      images: ["/images/bundles-raw-virgin.png"],
      featured: false,
      variants: [
        { sku: "AVN-CL-14-5X5", label: '14" · 5x5 HD Closure (Straight)', lengthInches: 14, density: "150%", laceSize: "5x5 HD", color: "Natural 1B", priceDeltaNgn: 0, stockCount: 14 },
        { sku: "AVN-CL-18-5X5", label: '18" · 5x5 HD Closure (Body Wave)', lengthInches: 18, density: "150%", laceSize: "5x5 HD", color: "Natural 1B", priceDeltaNgn: 20000, stockCount: 10 },
        { sku: "AVN-FR-18-13X4", label: '18" · 13x4 HD Frontal', lengthInches: 18, density: "150%", laceSize: "13x4 HD", color: "Natural 1B", priceDeltaNgn: 50000, stockCount: 7 },
      ],
    },
    {
      slug: "mulberry-champagne-silk-bonnet",
      name: "Mulberry Champagne Silk Sleep Bonnet",
      department: "ACCESSORIES" as const,
      category: "SILK_BONNETS" as const,
      shortDescription: "Double-lined 22-momme mulberry silk bonnet that locks in moisture & curls.",
      description:
        "Protect silk presses, braids, and luxury lace installs overnight without friction or flattened volume. Finished with a soft adjustable drawstring band that never leaves forehead marks.",
      careRitual: careAccessory,
      texture: null,
      laceType: null,
      badge: "Bestseller",
      basePriceNgn: 22000,
      images: ["/images/accessory-silk-bonnet.png"],
      featured: true,
      variants: [
        { sku: "AVN-BN-CHAMP-STD", label: "Champagne Gold · Standard", lengthInches: null, density: null, laceSize: null, color: "Champagne Gold", priceDeltaNgn: 0, stockCount: 25 },
        { sku: "AVN-BN-OBSID-STD", label: "Obsidian Black · Standard", lengthInches: null, density: null, laceSize: null, color: "Obsidian Black", priceDeltaNgn: 0, stockCount: 22 },
        { sku: "AVN-BN-CHAMP-XL", label: "Champagne Gold · Long Braid XL", lengthInches: null, density: null, laceSize: null, color: "Champagne Gold", priceDeltaNgn: 4500, stockCount: 18 },
      ],
    },
    {
      slug: "avanna-hd-lace-melt-edge-kit",
      name: "Avanna HD Lace Melt & Edge Kit",
      department: "ACCESSORIES" as const,
      category: "LACE_ADHESIVES" as const,
      shortDescription: "Waterproof lace melt spray, obsidian elastic melt band & dual-tip edge brush.",
      description:
        "Everything required for a salon-level seamless lace melt at home. Our humidity-resistant melt mist leaves zero white residue and rinses clean without pulling delicate hairline edges.",
      careRitual: careAccessory,
      texture: null,
      laceType: null,
      badge: "Studio Essential",
      basePriceNgn: 28500,
      images: ["/images/accessory-melt-kit.png"],
      featured: true,
      variants: [
        { sku: "AVN-MK-FULL", label: "Complete 3-Piece Melt Kit", lengthInches: null, density: null, laceSize: null, color: "Obsidian & Gold", priceDeltaNgn: 0, stockCount: 30 },
        { sku: "AVN-MK-SPRAY", label: "Melt Mist Spray Only (150ml)", lengthInches: null, density: null, laceSize: null, color: "Clear Formula", priceDeltaNgn: -11000, stockCount: 35 },
      ],
    },
    {
      slug: "signature-ceramic-salon-hot-comb",
      name: "Signature Ceramic Salon Hot Comb",
      department: "ACCESSORIES" as const,
      category: "STYLING_TOOLS" as const,
      shortDescription: "Fast-heating titanium-ceramic pressing comb with digital heat control & wide-tooth comb.",
      description:
        "Engineered for sleek flat-ironed wig roots, crisp center parts, and effortless silk presses up to 450°F with even heat distribution that minimizes thermal damage.",
      careRitual: "Allow the ceramic teeth to cool completely before wiping clean with a dry microfiber cloth.",
      texture: null,
      laceType: null,
      badge: "Pro Tool",
      basePriceNgn: 42000,
      images: ["/images/accessory-hot-comb.png"],
      featured: false,
      variants: [
        { sku: "AVN-HC-DUO", label: "Hot Comb + Detangling Wide-Tooth Comb", lengthInches: null, density: null, laceSize: null, color: "Matte Black & Gold", priceDeltaNgn: 0, stockCount: 16 },
        { sku: "AVN-HC-UK", label: "Hot Comb Only (UK/NG 3-Pin Plug)", lengthInches: null, density: null, laceSize: null, color: "Matte Black & Gold", priceDeltaNgn: -4000, stockCount: 15 },
      ],
    },
    {
      slug: "botanical-silk-gloss-hair-elixir",
      name: "Botanical Silk Gloss Hair Elixir",
      department: "ACCESSORIES" as const,
      category: "HAIR_CARE" as const,
      shortDescription: "Weightless argan, camellia & thermal-shield serum for mirror shine without grease.",
      description:
        "Formulated for raw virgin wigs, silk presses, and post-revamp maintenance. Just two drops seal split ends, block 450°F heat, and leave hair airy with a subtle warm vanilla-amber trail.",
      careRitual: "Warm 2–3 drops between palms and smooth evenly from mid-lengths to ends before or after styling.",
      texture: null,
      laceType: null,
      badge: "Clean Formula",
      basePriceNgn: 24000,
      images: ["/images/accessory-hair-oil.png"],
      featured: true,
      variants: [
        { sku: "AVN-ELX-50", label: "50ml Frosted Glass Dropper", lengthInches: null, density: null, laceSize: null, color: "Amber Glass", priceDeltaNgn: 0, stockCount: 28 },
        { sku: "AVN-ELX-100", label: "100ml Salon Refill Size", lengthInches: null, density: null, laceSize: null, color: "Amber Glass", priceDeltaNgn: 16000, stockCount: 14 },
      ],
    },
  ];

  for (const item of products) {
    const { variants, ...prodData } = item;
    const existing = await prisma.product.findUnique({ where: { slug: prodData.slug } });
    if (!existing) {
      await prisma.product.create({
        data: {
          ...prodData,
          variants: { create: variants },
        },
      });
    } else {
      await prisma.product.update({
        where: { slug: prodData.slug },
        data: prodData,
      });
    }
  }

  const services = [
    {
      slug: "signature-silk-press-steam",
      name: "Signature Silk Press & Steam Treatment",
      category: "SALON" as const,
      description: "Deep hydration steam therapy, precision trim, and weightless mirror-gloss silk press.",
      durationMins: 120,
      priceNgn: 35000,
      depositNgn: 15000,
      requiresWigDropoff: false,
      featured: true,
      sortOrder: 1,
    },
    {
      slug: "luxury-frontal-wig-install",
      name: "Luxury Frontal Wig Install & Melt",
      category: "SALON" as const,
      description: "Flat cornrow foundation, scalp protection, customized lace melt, and signature styling.",
      durationMins: 150,
      priceNgn: 45000,
      depositNgn: 20000,
      requiresWigDropoff: true,
      featured: true,
      sortOrder: 2,
    },
    {
      slug: "protective-knotless-braids",
      name: "Protective Knotless Luxury Braids",
      category: "SALON" as const,
      description: "Tension-free medium knotless braids with human-hair boho curls or neat dipped ends.",
      durationMins: 240,
      priceNgn: 55000,
      depositNgn: 20000,
      requiresWigDropoff: false,
      featured: false,
      sortOrder: 3,
    },
    {
      slug: "full-luxury-wig-spa-revamp",
      name: "Full Luxury Wig Spa & Revamp",
      category: "REVAMPS" as const,
      description: "Detangling, deep protein/moisture spa bath, band tightening, keratin glossing & fresh styling.",
      durationMins: 180,
      priceNgn: 30000,
      depositNgn: 15000,
      requiresWigDropoff: true,
      featured: true,
      sortOrder: 4,
    },
    {
      slug: "custom-coloring-toning-revamp",
      name: "Custom Colouring & Toning Revamp",
      category: "REVAMPS" as const,
      description: "Piano highlights, dimensional bronde, jet-black revival, or brass-free blonde toning + deep conditioning.",
      durationMins: 210,
      priceNgn: 55000,
      depositNgn: 25000,
      requiresWigDropoff: true,
      featured: true,
      sortOrder: 5,
    },
    {
      slug: "hd-lace-replacement-plucking",
      name: "HD Lace Closure / Frontal Replacement",
      category: "REVAMPS" as const,
      description: "Replace torn lace with fresh undetectable HD lace, custom hairline plucking & knot bleaching (lace sold separately or bring yours).",
      durationMins: 240,
      priceNgn: 42000,
      depositNgn: 20000,
      requiresWigDropoff: true,
      featured: false,
      sortOrder: 6,
    },
    {
      slug: "soft-glam-studio-beat",
      name: "Soft-Glam Studio Makeup Artistry",
      category: "MAKEUP" as const,
      description: "Luminous skin-first complexion, feathered brows, soft sculpted eyes, and mink lashes.",
      durationMins: 90,
      priceNgn: 45000,
      depositNgn: 20000,
      requiresWigDropoff: false,
      featured: true,
      sortOrder: 7,
    },
    {
      slug: "bridal-luxury-makeup-experience",
      name: "Bridal Luxury Makeup Experience",
      category: "MAKEUP" as const,
      description: "Full bridal skin prep, tear-proof & flash-ready luxury complexion, touch-up kit, and veil-ready polish.",
      durationMins: 150,
      priceNgn: 180000,
      depositNgn: 80000,
      requiresWigDropoff: false,
      featured: true,
      sortOrder: 8,
    },
    {
      slug: "editorial-photoshoot-glam",
      name: "Editorial & Photoshoot Artistry",
      category: "MAKEUP" as const,
      description: "High-definition camera-calibrated glam for campaigns, birthdays, and red-carpet events.",
      durationMins: 120,
      priceNgn: 75000,
      depositNgn: 30000,
      requiresWigDropoff: false,
      featured: false,
      sortOrder: 9,
    },
  ];

  for (const svc of services) {
    await prisma.service.upsert({
      where: { slug: svc.slug },
      update: svc,
      create: svc,
    });
  }

  console.log("Seeded House of Avanna database: 10 products, 9 services, promos, settings, and admin user.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
