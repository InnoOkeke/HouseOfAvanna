"""Generate crisp flat-editorial luxury studio product & beauty illustrations for remaining slots in public/images/."""

from pathlib import Path
from PIL import Image
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from convert_svg_to_png import find_browser, render_svg_to_png  # noqa: E402

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "images"
TMP_SVG_DIR = Path(__file__).resolve().parent / "_tmp_img_svgs"

BG = "#ECE7DF"
STONE = "#DFD8CD"
OBSIDIAN = "#111111"
ESPRESSO = "#231B17"
GOLD = "#C59B48"
GOLD_DARK = "#A67C2E"
ROSE = "#C87D6B"
CREAM = "#F8F5F0"
CREAM_SHADE = "#EAE3D7"


def wrap(body: str, w: int = 800, h: int = 1000) -> str:
    return (
        f'<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">\n'
        f'<rect width="{w}" height="{h}" fill="{BG}"/>\n'
        f'<rect x="0" y="{h - 210}" width="{w}" height="210" fill="{STONE}"/>\n'
        f"{body}\n</svg>\n"
    )


def mannequin_bust() -> str:
    return f"""
      <path d="M 332,760 L 468,760 L 456,825 Q 400,842 344,825 Z" fill="{CREAM_SHADE}"/>
      <ellipse cx="400" cy="760" rx="68" ry="14" fill="{CREAM}"/>
      <path d="M 274,760 C 282,665 322,625 352,600 L 354,536 L 446,536 L 448,600 C 478,625 518,665 526,760 Z" fill="{CREAM}"/>
      <path d="M 342,328 C 342,256 458,256 458,328 C 458,410 434,476 400,484 C 366,476 342,410 342,328 Z" fill="{CREAM}"/>
      <ellipse cx="400" cy="836" rx="135" ry="12" fill="#D4CCC0"/>
    """


def svg_wig_bone_straight() -> str:
    return wrap(f"""
      {mannequin_bust()}
      <!-- Sleek glass-straight center-part hair falling evenly below shoulders -->
      <path d="M 398,210 C 310,210 250,278 228,430 L 182,785 L 288,785 L 318,465 C 328,350 356,282 398,254 Z" fill="{OBSIDIAN}"/>
      <path d="M 402,210 C 490,210 550,278 572,430 L 618,785 L 512,785 L 482,465 C 472,350 444,282 402,254 Z" fill="{OBSIDIAN}"/>
      <rect x="398" y="210" width="4" height="58" fill="{CREAM_SHADE}"/>
      <!-- Crisp flat sheen strokes -->
      <path d="M 276,340 L 232,740" stroke="#262423" stroke-width="6" stroke-linecap="round"/>
      <path d="M 524,340 L 568,740" stroke="#262423" stroke-width="6" stroke-linecap="round"/>
      <circle cx="400" cy="148" r="7" fill="{GOLD}"/>
    """)


def svg_wig_body_wave() -> str:
    return wrap(f"""
      {mannequin_bust()}
      <path d="M 398,208 C 296,208 242,286 220,390 C 194,508 232,576 196,682 C 178,735 190,774 224,782 L 308,772 C 330,680 302,570 326,456 C 340,382 362,288 398,252 Z" fill="{ESPRESSO}"/>
      <path d="M 402,208 C 504,208 558,286 580,390 C 606,508 568,576 604,682 C 622,735 610,774 576,782 L 492,772 C 470,680 498,570 474,456 C 460,382 438,288 402,252 Z" fill="{ESPRESSO}"/>
      <path d="M 250,418 C 238,494 272,560 242,664" fill="none" stroke="#362A24" stroke-width="8" stroke-linecap="round"/>
      <path d="M 550,418 C 562,494 528,560 558,664" fill="none" stroke="#362A24" stroke-width="8" stroke-linecap="round"/>
      <rect x="398" y="208" width="4" height="54" fill="{CREAM_SHADE}"/>
    """)


def svg_wig_deep_wave() -> str:
    return wrap(f"""
      {mannequin_bust()}
      <path d="M 400,204
               C 312,202 252,258 238,318 C 206,354 228,402 198,442 C 172,478 202,526 178,566
               C 156,604 196,652 178,696 C 166,728 194,764 236,766 L 316,748
               C 302,690 324,628 310,564 C 332,494 316,422 338,348 C 350,296 374,264 400,254
               C 426,264 450,296 462,348 C 484,422 468,494 490,564 C 476,628 498,690 484,748 L 564,766
               C 606,764 634,728 622,696 C 604,652 644,604 622,566 C 598,526 628,478 602,442
               C 572,402 594,354 562,318 C 548,258 488,202 400,204 Z" fill="{OBSIDIAN}"/>
      <circle cx="238" cy="480" r="14" fill="#232120"/>
      <circle cx="562" cy="480" r="14" fill="#232120"/>
      <circle cx="216" cy="610" r="16" fill="#232120"/>
      <circle cx="584" cy="610" r="16" fill="#232120"/>
    """)


def svg_wig_kinky_straight() -> str:
    return wrap(f"""
      {mannequin_bust()}
      <path d="M 400,204 C 296,204 238,274 220,382 C 198,510 184,650 186,748 L 298,742
               C 310,620 318,480 336,364 C 350,296 374,264 400,254
               C 426,264 450,296 464,364 C 482,480 490,620 502,742 L 614,748
               C 616,650 602,510 580,382 C 562,274 504,204 400,204 Z" fill="{ESPRESSO}"/>
      <path d="M 244,360 Q 222,520 226,690" fill="none" stroke="#342923" stroke-width="10" stroke-linecap="round"/>
      <path d="M 556,360 Q 578,520 574,690" fill="none" stroke="#342923" stroke-width="10" stroke-linecap="round"/>
      <rect x="398" y="204" width="4" height="52" fill="{CREAM_SHADE}"/>
    """)


def svg_bundles_raw_virgin() -> str:
    bundles = ""
    for i, (cx, col) in enumerate([(230, OBSIDIAN), (400, ESPRESSO), (570, OBSIDIAN)]):
        bundles += f"""
          <rect x="{cx - 46}" y="190" width="92" height="580" rx="44" fill="{col}"/>
          <rect x="{cx - 50}" y="290" width="100" height="24" rx="6" fill="{GOLD}"/>
          <path d="M {cx - 18},314 L {cx - 34},368 L {cx - 10},354 Z" fill="{GOLD}"/>
          <path d="M {cx + 18},314 L {cx + 34},368 L {cx + 10},354 Z" fill="{GOLD}"/>
          <line x1="{cx - 16}" y1="360" x2="{cx - 16}" y2="710" stroke="#292422" stroke-width="4" stroke-linecap="round"/>
        """
    return wrap(f"""
      <ellipse cx="400" cy="810" rx="280" ry="18" fill="#D4CCC0"/>
      {bundles}
    """)


def svg_accessory_silk_bonnet() -> str:
    return wrap(f"""
      <ellipse cx="400" cy="790" rx="240" ry="20" fill="#D4CCC0"/>
      <!-- Champagne Gold Silk Bonnet -->
      <path d="M 190,560 C 170,360 270,220 420,220 C 570,220 650,350 620,560 C 570,630 240,630 190,560 Z" fill="{GOLD}"/>
      <path d="M 206,548 C 280,582 520,582 606,548 C 608,588 570,618 404,618 C 242,618 202,588 206,548 Z" fill="{GOLD_DARK}"/>
      <!-- Folded Obsidian Inner Silk Trim -->
      <path d="M 218,620 C 276,650 518,650 582,620 C 594,690 546,746 400,746 C 254,746 206,690 218,620 Z" fill="{OBSIDIAN}"/>
      <circle cx="485" cy="360" r="18" fill="#D5AE60"/>
    """)


def svg_accessory_hot_comb() -> str:
    return wrap(f"""
      <ellipse cx="400" cy="836" rx="220" ry="16" fill="#D4CCC0"/>
      <!-- Sleek Matte Obsidian Ceramic Hot Comb -->
      <g transform="rotate(-14 360 500)">
        <rect x="330" y="160" width="56" height="230" rx="18" fill="{GOLD}"/>
        {"".join(f'<rect x="292" y="{182 + i * 18}" width="44" height="7" rx="3.5" fill="{GOLD_DARK}"/>' for i in range(11))}
        <rect x="336" y="380" width="44" height="390" rx="22" fill="{OBSIDIAN}"/>
        <circle cx="358" cy="442" r="8" fill="{GOLD}"/>
        <rect x="348" y="476" width="20" height="58" rx="10" fill="#2A2826"/>
      </g>
      <!-- Companion Wide-Tooth Detangling Comb -->
      <g transform="translate(150, 120) rotate(12 460 520)">
        <rect x="380" y="310" width="32" height="390" rx="14" fill="{OBSIDIAN}"/>
        {"".join(f'<rect x="316" y="{330 + i * 24}" width="70" height="10" rx="5" fill="{OBSIDIAN}"/>' for i in range(10))}
      </g>
    """)


def svg_accessory_hair_oil() -> str:
    return wrap(f"""
      <ellipse cx="400" cy="820" rx="165" ry="18" fill="#D4CCC0"/>
      <!-- Pipette Bulb & Collar -->
      <path d="M 378,200 C 378,164 422,164 422,200 L 422,260 L 378,260 Z" fill="{OBSIDIAN}"/>
      <rect x="364" y="254" width="72" height="44" rx="8" fill="{GOLD}"/>
      <rect x="372" y="298" width="56" height="36" fill="{GOLD_DARK}"/>
      <!-- Amber Frosted Bottle Body -->
      <path d="M 294,404 C 294,354 342,334 372,334 L 428,334 C 458,334 506,354 506,404 L 506,770 C 506,796 486,812 460,812 L 340,812 C 314,812 294,796 294,770 Z" fill="{GOLD}"/>
      <rect x="320" y="424" width="160" height="296" rx="10" fill="{CREAM}"/>
      <circle cx="400" cy="542" r="28" fill="{GOLD}"/>
      <rect x="356" y="596" width="88" height="4" rx="2" fill="{OBSIDIAN}"/>
      <rect x="372" y="614" width="56" height="3" rx="1.5" fill="{ROSE}"/>
    """)


def svg_revamp_after() -> str:
    return wrap(f"""
      {mannequin_bust()}
      <!-- Freshly revamped, lustrous, bouncy salon blowout waves -->
      <path d="M 400,204
               C 292,204 236,282 214,394 C 190,516 218,608 176,716 C 164,752 192,784 240,782
               L 318,754 C 334,668 308,568 328,452 C 340,378 364,284 400,252
               C 436,284 460,378 472,452 C 492,568 466,668 482,754
               L 560,782 C 608,784 636,752 624,716 C 582,608 610,516 586,394
               C 564,282 508,204 400,204 Z" fill="{OBSIDIAN}"/>
      <!-- Crisp flat gloss highlights -->
      <path d="M 278,314 C 254,410 272,510 236,646" fill="none" stroke="{GOLD}" stroke-width="5" stroke-linecap="round"/>
      <path d="M 522,314 C 546,410 528,510 564,646" fill="none" stroke="{GOLD}" stroke-width="5" stroke-linecap="round"/>
      <rect x="398" y="204" width="4" height="54" fill="{CREAM_SHADE}"/>
    """)


def svg_service_makeup() -> str:
    return wrap(f"""
      <rect width="800" height="1000" fill="{OBSIDIAN}"/>
      <rect x="0" y="790" width="800" height="210" fill="#1C1B1A"/>
      <!-- Minimalist Editorial Compact + Lip Velvet + Brush Trio -->
      <circle cx="340" cy="440" r="145" fill="{GOLD}"/>
      <circle cx="340" cy="440" r="112" fill="{ROSE}"/>
      <circle cx="340" cy="440" r="70" fill="#DFAA9A"/>
      <!-- Luxury Obsidian & Gold Lipstick -->
      <rect x="468" y="456" width="84" height="250" rx="8" fill="#1F1D1B" stroke="{GOLD}" stroke-width="3"/>
      <rect x="480" y="376" width="60" height="80" fill="{GOLD}"/>
      <path d="M 488,376 L 488,316 C 488,282 532,268 532,306 L 532,376 Z" fill="{ROSE}"/>
      <!-- Angled Kabuki Brush -->
      <rect x="206" y="430" width="38" height="310" rx="14" fill="#2A2724"/>
      <rect x="204" y="370" width="42" height="66" rx="4" fill="{GOLD}"/>
      <path d="M 192,370 C 186,294 210,256 225,256 C 240,256 264,294 258,370 Z" fill="{CREAM}"/>
    """)


def svg_service_salon() -> str:
    return wrap(f"""
      <!-- Minimalist Modern Luxury Salon Vignette (Alabaster Wall + Obsidian Chair + Gold Arch Mirror) -->
      <rect x="220" y="130" width="360" height="520" rx="180" fill="{GOLD}"/>
      <rect x="234" y="144" width="332" height="492" rx="166" fill="{CREAM}"/>
      <path d="M 278,560 L 522,220 L 522,272 L 320,560 Z" fill="#FFFFFF"/>
      <!-- Minimalist Styling Chair -->
      <rect x="386" y="690" width="28" height="125" fill="{GOLD}"/>
      <ellipse cx="400" cy="824" rx="110" ry="16" fill="{GOLD_DARK}"/>
      <rect x="302" y="540" width="196" height="156" rx="34" fill="{OBSIDIAN}"/>
      <rect x="282" y="618" width="236" height="44" rx="18" fill="#22201E"/>
      <rect x="292" y="656" width="216" height="36" rx="12" fill="{OBSIDIAN}"/>
    """)


IMAGES = {
    "wig-bone-straight": svg_wig_bone_straight(),
    "wig-body-wave": svg_wig_body_wave(),
    "wig-deep-wave": svg_wig_deep_wave(),
    "wig-kinky-straight": svg_wig_kinky_straight(),
    "bundles-raw-virgin": svg_bundles_raw_virgin(),
    "accessory-silk-bonnet": svg_accessory_silk_bonnet(),
    "accessory-hot-comb": svg_accessory_hot_comb(),
    "accessory-hair-oil": svg_accessory_hair_oil(),
    "revamp-after": svg_revamp_after(),
    "service-makeup": svg_service_makeup(),
    "service-salon": svg_service_salon(),
}


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TMP_SVG_DIR.mkdir(parents=True, exist_ok=True)
    browser = find_browser()
    for name, content in IMAGES.items():
        assert "gradient" not in content.lower()
        svg_path = TMP_SVG_DIR / f"{name}.svg"
        png_path = OUT_DIR / f"{name}.png"
        svg_path.write_text(content, encoding="utf-8")
        render_svg_to_png(browser, svg_path, png_path)
        # Downscale cleanly from 2x (1600x2000) to crisp 800x1000
        with Image.open(png_path) as img:
            img.resize((800, 1000), Image.Resampling.LANCZOS).save(png_path, "PNG")
        print(f"Rendered {png_path.name}")
    for f in TMP_SVG_DIR.glob("*.svg"):
        f.unlink()
    TMP_SVG_DIR.rmdir()


if __name__ == "__main__":
    main()
