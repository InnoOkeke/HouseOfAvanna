# House of Avanna — Brand Kit

**Tagline:** Luxury Hair Salon · Wigs & Revamps · Makeup Artistry

## The logo
Italic Bodoni "Avanna." under a spaced "HOUSE OF" line, where the **O in HOUSE is the three-circle icon**
(salon, hair and makeup overlapping). The same three-circle mark is the standalone brand icon.

## Colours (flat solid, no gradients)
| Name | HEX | Use |
| :-- | :-- | :-- |
| Obsidian Black | `#111111` | Dark surfaces |
| Matte Champagne Gold | `#C59B48` (dark bg) / `#A67C2E` (light bg) | Accent, full stop, rules |
| Warm Alabaster | `#F5F2EC` | Light surfaces |
| Terracotta Rose | `#C87D6B` (dark) / `#B8665A` (light) | Icon accent |
| Warm Stone | `#9E9890` (dark bg) / `#7A756E` (light bg) | Secondary text |

## Typography
- Wordmark: Bodoni MT Italic
- Labels and tracked caps: Century Gothic
- Body and UI: Segoe UI

The wordmark uses live text, so convert it to outlines before sending to a printer or sign maker.

## Files
`design/svg/` holds the 16 vector assets and `design/png/` the 2x PNG exports (plus `png/icons/` favicon and app sizes).

| # | Asset |
| :-- | :-- |
| 01-04 | Primary logo: dark, light, transparent (dark text), transparent (white text) |
| 05-07 | Wide logo (1600x480): dark, light, transparent |
| 08-10 | Brand icon: dark, light, transparent |
| 11-12 | Business card front and back |
| 13 | Social profile avatar |
| 14 | Social cover banner |
| 15 | Brand style guide |
| 16 | Packaging hang tag |

## Rebuild
```
python design/generate_brand_kit.py
python design/convert_svg_to_png.py
```
Open `design/brand-preview.html` to browse everything.
