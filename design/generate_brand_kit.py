"""House of Avanna brand kit. One logo (icon replaces the O in HOUSE), flat solid colours only.

Run:  python design/generate_brand_kit.py   then   python design/convert_svg_to_png.py
"""

import itertools
import xml.etree.ElementTree as ET
from pathlib import Path

from PIL import ImageFont

ROOT = Path(__file__).resolve().parent
SVG_DIR = ROOT / "svg"

SANS = "'Century Gothic', 'Futura', 'Segoe UI', sans-serif"
SERIF = "'Bodoni MT', 'Didot', Georgia, serif"
UI = "'Segoe UI', 'Century Gothic', sans-serif"

TAGLINE = "LUXURY HAIR SALON &#183; WIGS &amp; REVAMPS &#183; MAKEUP ARTISTRY"
TAGLINE_SHORT = "LUXURY HAIR &#183; WIGS &#183; MAKEUP"

# Flat colours only. Circle overlaps are hand-picked solid mixes (no blending, no gradients).
DARK = dict(bg="#111111", ink="#FFFFFF", gold="#C59B48", rose="#C87D6B", cream="#F5F2EC", sub="#9E9890",
            p01="#B5694E", p02="#E2C98F", p12="#EBBFB0", tri="#111111", card="#1C1B1A", rule="#2B2927")
LIGHT = dict(bg="#F5F2EC", ink="#111111", gold="#A67C2E", rose="#B8665A", cream="#111111", sub="#7A756E",
             p01="#8F4A3A", p02="#6B5326", p12="#6B3F37", tri="#F5F2EC", card="#FFFFFF", rule="#E0DAD0")

CIRCLES = [(256, 199), (190, 313), (322, 313)]
R = 108
BBOX = (82, 91, 430, 421)
GOTHIC = r"C:\Windows\Fonts\GOTHIC.TTF"
BODONI_I = r"C:\Windows\Fonts\BOD_I.TTF"

_ids = itertools.count()


def uid() -> str:
    return f"u{next(_ids)}"


def _len(font: str, text: str, size: float, fallback: float) -> float:
    try:
        return ImageFont.truetype(font, 1000).getlength(text) * size / 1000
    except OSError:
        return fallback * size * len(text)


def svg(w, h, body):
    return (f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" '
            f'width="{w}" height="{h}" viewBox="0 0 {w} {h}">\n{body}\n</svg>\n')


def trio(tx, ty, s, t, hole=False):
    """Three-circle mark. hole=True cuts the centre out so it is truly transparent."""
    u = uid()
    defs = "".join(f'<clipPath id="c{i}{u}"><circle cx="{cx}" cy="{cy}" r="{R}"/></clipPath>'
                   for i, (cx, cy) in enumerate(CIRCLES))
    c2 = CIRCLES[2]
    triple = (f'<g clip-path="url(#c0{u})"><g clip-path="url(#c1{u})">'
              f'<circle cx="{c2[0]}" cy="{c2[1]}" r="{R}" fill="%s"/></g></g>')
    if hole:
        defs += (f'<mask id="m{u}" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">'
                 f'<rect width="512" height="512" fill="#FFFFFF"/>{triple % "#000000"}</mask>')
    cols = [t["gold"], t["rose"], t["cream"]]
    body = "".join(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="{c}"/>' for (cx, cy), c in zip(CIRCLES, cols))
    for (i, j), key in (((0, 1), "p01"), ((0, 2), "p02"), ((1, 2), "p12")):
        cj = CIRCLES[j]
        body += f'<g clip-path="url(#c{i}{u})"><circle cx="{cj[0]}" cy="{cj[1]}" r="{R}" fill="{t[key]}"/></g>'
    if not hole:
        body += triple % t["tri"]
    wrap = f'<g mask="url(#m{u})">{body}</g>' if hole else body
    return f'<g transform="translate({tx:.2f},{ty:.2f}) scale({s:.5f})"><defs>{defs}</defs>{wrap}</g>'


def trio_centered(cx, cy, height, t, hole=False):
    s = height / (BBOX[3] - BBOX[1])
    return trio(cx - 256 * s, cy - 256 * s, s, t, hole)


def trio_top(cx, top, s, t, hole=False):
    w = (BBOX[2] - BBOX[0]) * s
    return trio(cx - w / 2 - BBOX[0] * s, top - BBOX[1] * s, s, t, hole)


# ---------------------------------------------------------------- the logo
EYEBROW_SIZE, EYEBROW_LS = 44, 14


def eyebrow(t, cx, base, hole=False):
    word = "HOUSE OF"
    cap = 0.72 * EYEBROW_SIZE
    icon_h = cap * 1.3
    icon_w = icon_h * (BBOX[2] - BBOX[0]) / (BBOX[3] - BBOX[1])
    advs = [_len(GOTHIC, c, EYEBROW_SIZE, 0.62) for c in word]
    advs[1] = icon_w + EYEBROW_SIZE * 0.3  # the icon gets its own slot with breathing room
    total = sum(advs) + EYEBROW_LS * (len(word) - 1)
    x = cx - total / 2
    out = ""
    for i, (ch, a) in enumerate(zip(word, advs)):
        if i == 1:  # the O of HOUSE becomes the three-circle mark
            out += trio_centered(x + a / 2, base - cap * 0.55, icon_h, t, hole)
        elif ch != " ":
            out += f'<text x="{x:.1f}" y="{base}" font-family="{SANS}" font-size="{EYEBROW_SIZE}" fill="{t["sub"]}">{ch}</text>'
        x += a + EYEBROW_LS
    return out


def logo(t, tagline=True, hole=False):
    """Logo in a 1200x800 local space, optically centred on (600, 400)."""
    out = eyebrow(t, 600, 297, hole)
    out += (f'<text x="600" y="460" text-anchor="middle" font-family="{SERIF}" font-style="italic" '
            f'font-size="190" fill="{t["ink"]}">Avanna<tspan fill="{t["gold"]}">.</tspan></text>')
    if tagline:
        out += (f'<rect x="574" y="490" width="52" height="2.5" rx="1.25" fill="{t["gold"]}"/>'
                f'<text x="600" y="535" dx="-2" text-anchor="middle" font-family="{UI}" font-size="17" '
                f'font-weight="600" letter-spacing="4" fill="{t["sub"]}">{TAGLINE}</text>')
    return out


def put_logo(t, cx, cy, s, tagline=True, hole=False):
    local_cy = 400 if tagline else 363
    return (f'<g transform="translate({cx - 600 * s:.2f},{cy - local_cy * s:.2f}) scale({s})">'
            f'{logo(t, tagline, hole)}</g>')


def bg(t, w, h):
    return f'<rect width="{w}" height="{h}" fill="{t["bg"]}"/>'


# ---------------------------------------------------------------- assets
def a_primary(t, with_bg=True, hole=False):
    return svg(1200, 800, (bg(t, 1200, 800) if with_bg else "") + logo(t, True, hole))


def a_wide(t, with_bg=True, hole=False):
    return svg(1600, 480, (bg(t, 1600, 480) if with_bg else "") + put_logo(t, 800, 240, 0.8, True, hole))


def a_icon(t, with_bg=True, hole=False):
    body = bg(t, 512, 512) if with_bg else ""
    if with_bg:
        body += trio_top(256, 100, 0.95, t)
    else:
        body += trio_top(256, 40, 1.3, t, hole)
    return svg(512, 512, body)


def a_card_front():
    t = DARK
    return svg(1050, 600, bg(t, 1050, 600) + put_logo(t, 525, 300, 0.74))


def a_card_back():
    t = LIGHT
    services = ["Luxury Hair Salon &amp; Styling", "Premium Wigs &amp; Hair Sales",
                "Wig Revamps &amp; Colouring", "Bridal &amp; Editorial Makeup"]
    svc = ""
    for i, s in enumerate(services):
        y = 326 + i * 48
        svc += (f'<circle cx="86" cy="{y - 5}" r="4" fill="{t["gold"]}"/>'
                f'<text x="106" y="{y}" font-family="{UI}" font-size="17" fill="{t["ink"]}">{s}</text>')
    contacts = [("INSTAGRAM", "@houseofavanna"), ("EMAIL", "hello@houseofavanna.com"),
                ("WEBSITE", "www.houseofavanna.com"), ("TELEPHONE", "+234 000 000 0000"),
                ("STUDIO HOURS", "By Appointment &amp; Walk-In")]
    con = ""
    for i, (k, v) in enumerate(contacts):
        y = 112 + i * 74
        con += (f'<text x="576" y="{y}" font-family="{UI}" font-size="11" font-weight="700" letter-spacing="3" fill="{t["gold"]}">{k}</text>'
                f'<text x="576" y="{y + 24}" font-family="{UI}" font-size="18.5" fill="{t["ink"]}">{v}</text>')
    return svg(1050, 600, f"""{bg(t, 1050, 600)}
  {put_logo(t, 270, 150, 0.5, tagline=False)}
  <text x="80" y="246" font-family="{UI}" font-size="11.5" font-weight="700" letter-spacing="3.2" fill="{t['gold']}">SIGNATURE SERVICES</text>
  <rect x="80" y="262" width="380" height="1.5" fill="{t['rule']}"/>
  {svc}
  <rect x="518" y="76" width="1.5" height="448" fill="{t['rule']}"/>
  {con}
  <rect x="576" y="484" width="376" height="46" rx="23" fill="{DARK['bg']}"/>
  <text x="764" y="512" dx="-1.5" text-anchor="middle" font-family="{UI}" font-size="12" font-weight="600" letter-spacing="3" fill="#FFFFFF">{TAGLINE_SHORT}</text>""")


def a_avatar():
    t = DARK
    return svg(1080, 1080, bg(t, 1080, 1080) + trio_top(540, 290, 1.5, t))


def a_cover():
    t = DARK
    pills = ["HAIR SALES", "WIG REVAMPS", "GLAM MAKEUP", "SALON CARE"]
    p = ""
    for i, label in enumerate(pills):
        x = 1010 + (i % 2) * 300
        y = 250 + (i // 2) * 64
        p += (f'<rect x="{x}" y="{y}" width="280" height="46" rx="23" fill="{t["card"]}" stroke="{t["gold"]}" stroke-width="1.5"/>'
              f'<text x="{x + 140}" y="{y + 29}" dx="-1.2" text-anchor="middle" font-family="{UI}" font-size="12.5" '
              f'font-weight="600" letter-spacing="2.4" fill="#FFFFFF">{label}</text>')
    return svg(1640, 624, f"""{bg(t, 1640, 624)}
  {put_logo(t, 540, 312, 0.95)}
  <rect x="968" y="170" width="2" height="284" fill="{t['rule']}"/>
  <text x="1010" y="222" font-family="{UI}" font-size="12" font-weight="700" letter-spacing="4" fill="{t['gold']}">WHAT WE DO</text>
  {p}
  <text x="1010" y="408" font-family="{UI}" font-size="15" fill="{t['sub']}">Book your appointment: @houseofavanna</text>""")


def a_guide():
    d, l = DARK, LIGHT
    sw = [("OBSIDIAN BLACK", "#111111", "Primary dark surface", "#FFFFFF"),
          ("MATTE CHAMPAGNE", "#C59B48", "Signature gold accent", "#111111"),
          ("WARM ALABASTER", "#F5F2EC", "Primary light surface", "#111111"),
          ("TERRACOTTA ROSE", "#C87D6B", "Beauty accent", "#111111"),
          ("WARM STONE", "#7A756E", "Secondary text", "#FFFFFF")]
    swatches = ""
    for i, (n, h, r, c) in enumerate(sw):
        swatches += (f'<g transform="translate({70 + i * 296},596)"><rect width="272" height="126" rx="8" fill="{h}" stroke="#E0DAD0" stroke-width="1.5"/>'
                     f'<text x="18" y="106" font-family="{UI}" font-size="13" font-weight="700" letter-spacing="1.8" fill="{c}">{h}</text>'
                     f'<text y="152" font-family="{UI}" font-size="13.5" font-weight="700" letter-spacing="2" fill="#111111">{n}</text>'
                     f'<text y="174" font-family="{UI}" font-size="13" fill="#7A756E">{r}</text></g>')
    pillars = [("01 / LUXURY HAIR SALON", "Silk presses, protective styling,", "treatments &amp; scalp care."),
               ("02 / WIGS &amp; HAIR SALES", "Raw &amp; virgin human hair bundles,", "closures, frontals &amp; custom wigs."),
               ("03 / WIG REVAMPS", "Deep restoration, lace repair,", "custom colouring &amp; restyling."),
               ("04 / MAKEUP ARTISTRY", "Soft-glam, bridal &amp; editorial", "artistry for luminous skin.")]
    pil = ""
    for i, (a, b, c) in enumerate(pillars):
        pil += (f'<g transform="translate({70 + i * 370},960)"><rect width="346" height="96" rx="8" fill="#FFFFFF" stroke="#E0DAD0" stroke-width="1.5"/>'
                f'<text x="22" y="34" font-family="{UI}" font-size="12.5" font-weight="700" letter-spacing="2.2" fill="{l["gold"]}">{a}</text>'
                f'<text x="22" y="58" font-family="{UI}" font-size="13" fill="{l["sub"]}">{b}</text>'
                f'<text x="22" y="78" font-family="{UI}" font-size="13" fill="{l["sub"]}">{c}</text></g>')
    return svg(1600, 1100, f"""{bg(l, 1600, 1100)}
  <rect width="1600" height="118" fill="{d['bg']}"/><rect y="118" width="1600" height="3" fill="{d['gold']}"/>
  <text x="70" y="54" font-family="{SANS}" font-size="13" letter-spacing="6" fill="{d['sub']}">BRAND DESIGN SYSTEM</text>
  <text x="70" y="94" font-family="{SERIF}" font-style="italic" font-size="44" fill="#FFFFFF">House of Avanna<tspan fill="{d['gold']}">.</tspan></text>
  <text x="1530" y="68" text-anchor="end" font-family="{UI}" font-size="14" font-weight="600" letter-spacing="3" fill="{d['gold']}">{TAGLINE}</text>

  <text x="70" y="166" font-family="{UI}" font-size="13" font-weight="700" letter-spacing="3.2" fill="{l['gold']}">01 &#8212; LOGO &amp; ICON</text>
  <g transform="translate(70,186)"><rect width="540" height="330" rx="10" fill="{d['bg']}"/>{put_logo(d, 270, 165, 0.5)}</g>
  <g transform="translate(636,186)"><rect width="540" height="330" rx="10" fill="#FFFFFF" stroke="#E0DAD0" stroke-width="1.5"/>{put_logo(l, 270, 165, 0.5)}</g>
  <g transform="translate(1202,186)"><rect width="328" height="330" rx="10" fill="{d['bg']}"/>{trio_top(164, 56, 0.62, d)}
    <text x="164" y="304" text-anchor="middle" font-family="{UI}" font-size="11.5" font-weight="600" letter-spacing="2.4" fill="{d['sub']}">BRAND ICON</text></g>

  <text x="70" y="574" font-family="{UI}" font-size="13" font-weight="700" letter-spacing="3.2" fill="{l['gold']}">02 &#8212; FLAT SOLID COLOURS</text>
  {swatches}

  <text x="70" y="814" font-family="{UI}" font-size="13" font-weight="700" letter-spacing="3.2" fill="{l['gold']}">03 &#8212; TYPOGRAPHY</text>
  <g transform="translate(70,830)"><rect width="714" height="86" rx="8" fill="#FFFFFF" stroke="#E0DAD0" stroke-width="1.5"/>
    <text x="24" y="32" font-family="{UI}" font-size="11.5" font-weight="700" letter-spacing="2.4" fill="{l['gold']}">WORDMARK &#8212; BODONI MT ITALIC</text>
    <text x="24" y="72" font-family="{SERIF}" font-style="italic" font-size="38" fill="#111111">Avanna<tspan fill="{l['gold']}">.</tspan> Aa Bb Cc</text></g>
  <g transform="translate(816,830)"><rect width="714" height="86" rx="8" fill="#FFFFFF" stroke="#E0DAD0" stroke-width="1.5"/>
    <text x="24" y="32" font-family="{UI}" font-size="11.5" font-weight="700" letter-spacing="2.4" fill="{l['gold']}">LABELS &amp; BODY &#8212; CENTURY GOTHIC / SEGOE UI</text>
    <text x="24" y="66" font-family="{UI}" font-size="20" font-weight="600" letter-spacing="3" fill="#111111">HOUSE OF AVANNA &#183; BOOK NOW</text></g>

  <text x="70" y="944" font-family="{UI}" font-size="13" font-weight="700" letter-spacing="3.2" fill="{l['gold']}">04 &#8212; SERVICES</text>
  {pil}""")


def a_tag():
    t = DARK
    fields = ""
    for i, lab in enumerate(["TEXTURE", "LENGTH", "LACE / GRADE"]):
        y = 790 + i * 62
        fields += (f'<text x="104" y="{y}" font-family="{UI}" font-size="13" font-weight="700" letter-spacing="3.5" fill="{t["gold"]}">{lab}</text>'
                   f'<rect x="276" y="{y + 3}" width="320" height="1.5" fill="{t["rule"]}"/>')
    return svg(700, 1200, f"""{bg(t, 700, 1200)}
  <circle cx="350" cy="92" r="22" fill="{t['card']}" stroke="{t['rule']}" stroke-width="5"/><circle cx="350" cy="92" r="14" fill="{t['bg']}"/>
  {trio_top(350, 170, 0.55, t)}
  {put_logo(t, 350, 540, 0.62)}
  <text x="350" y="690" dx="-1.8" text-anchor="middle" font-family="{UI}" font-size="13.5" font-weight="600" letter-spacing="3.6" fill="{t['gold']}">100% LUXURY VIRGIN HAIR &amp; REVAMP CARE</text>
  {fields}
  <rect x="88" y="988" width="524" height="124" rx="10" fill="{t['card']}"/>
  <text x="350" y="1018" dx="-1.6" text-anchor="middle" font-family="{UI}" font-size="12" font-weight="700" letter-spacing="3.2" fill="{t['gold']}">CARE &amp; LONGEVITY RITUAL</text>
  <text x="350" y="1048" text-anchor="middle" font-family="{UI}" font-size="13.5" fill="{t['sub']}">Detangle gently from ends upward with a wide-tooth comb.</text>
  <text x="350" y="1070" text-anchor="middle" font-family="{UI}" font-size="13.5" fill="{t['sub']}">Cleanse with sulfate-free wash and air dry flat.</text>
  <text x="350" y="1092" text-anchor="middle" font-family="{UI}" font-size="13.5" fill="{t['sub']}">Apply heat protectant before thermal styling.</text>
  <text x="350" y="1152" dx="-1.5" text-anchor="middle" font-family="{UI}" font-size="12" font-weight="600" letter-spacing="3" fill="{t['sub']}">@HOUSEOFAVANNA &#183; WWW.HOUSEOFAVANNA.COM</text>""")


def build():
    return {
        "01-primary-logo-dark.svg": a_primary(DARK),
        "02-primary-logo-light.svg": a_primary(LIGHT),
        "03-primary-logo-transparent.svg": a_primary(LIGHT, False, True),
        "04-primary-logo-transparent-gold.svg": a_primary(DARK, False, True),
        "05-wide-logo-dark.svg": a_wide(DARK),
        "06-wide-logo-light.svg": a_wide(LIGHT),
        "07-wide-logo-transparent.svg": a_wide(LIGHT, False, True),
        "08-brand-icon-dark.svg": a_icon(DARK),
        "09-brand-icon-light.svg": a_icon(LIGHT),
        "10-brand-icon-transparent.svg": a_icon(DARK, False, True),
        "11-business-card-front.svg": a_card_front(),
        "12-business-card-back.svg": a_card_back(),
        "13-social-profile-avatar.svg": a_avatar(),
        "14-social-cover-banner.svg": a_cover(),
        "15-brand-style-guide.svg": a_guide(),
        "16-packaging-hang-tag.svg": a_tag(),
    }


def main():
    SVG_DIR.mkdir(parents=True, exist_ok=True)
    files = build()
    for name, content in files.items():
        assert "gradient" not in content.lower(), f"gradient in {name}"
        ET.fromstring(content)
        (SVG_DIR / name).write_text(content, encoding="utf-8")
    print(f"Wrote {len(files)} SVGs to {SVG_DIR}")


if __name__ == "__main__":
    main()
