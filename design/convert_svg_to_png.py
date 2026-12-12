"""Convert all House of Avanna SVGs in design/svg/ to 2x high-resolution PNGs in design/png/."""

from __future__ import annotations

import argparse
import subprocess
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path
from PIL import Image, ImageStat

ROOT = Path(__file__).resolve().parent
SVG_DIR = ROOT / "svg"
PNG_DIR = ROOT / "png"
ICONS_DIR = PNG_DIR / "icons"

BROWSER_CANDIDATES = [
    Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
    Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
    Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
]

SCALE_FACTOR = 2


def find_browser() -> Path:
    """Locate an installed Chromium-based browser executable."""
    for candidate in BROWSER_CANDIDATES:
        if candidate.exists():
            return candidate
    raise FileNotFoundError("Neither Google Chrome nor Microsoft Edge was found.")


def parse_svg_dimensions(svg_path: Path) -> tuple[int, int]:
    """Parse integer width and height from an SVG's attributes or viewBox."""
    tree = ET.parse(svg_path)
    root = tree.getroot()
    w_attr = root.attrib.get("width")
    h_attr = root.attrib.get("height")
    if w_attr and h_attr:
        w = int(round(float(w_attr.replace("px", "").strip())))
        h = int(round(float(h_attr.replace("px", "").strip())))
        return w, h

    viewbox = root.attrib.get("viewBox", "").strip()
    parts = [float(p) for p in viewbox.replace(",", " ").split() if p]
    if len(parts) == 4:
        return int(round(parts[2])), int(round(parts[3]))
    raise ValueError(f"Could not determine width/height for {svg_path.name}")


def render_svg_to_png(browser: Path, svg_path: Path, png_path: Path) -> tuple[int, int]:
    """Render an SVG at 2x scale using headless Chromium with alpha transparency."""
    w, h = parse_svg_dimensions(svg_path)
    raw_svg = svg_path.read_text(encoding="utf-8")
    # Strip optional XML declaration before embedding inside HTML5
    if raw_svg.lstrip().startswith("<?xml"):
        raw_svg = raw_svg.split("?>", 1)[1].lstrip()

    html_doc = (
        "<!DOCTYPE html><html><head><meta charset=\"utf-8\">"
        f"<style>*{{margin:0;padding:0;box-sizing:border-box;}}"
        f"html,body{{width:{w}px;height:{h}px;overflow:hidden;background:transparent;}}"
        f"svg{{display:block;width:{w}px;height:{h}px;}}</style>"
        f"</head><body>{raw_svg}</body></html>"
    )

    with tempfile.TemporaryDirectory(prefix="avanna_render_") as tmp_dir:
        tmp_path = Path(tmp_dir)
        html_file = tmp_path / f"{svg_path.stem}.html"
        profile_dir = tmp_path / "profile"
        profile_dir.mkdir(parents=True, exist_ok=True)
        html_file.write_text(html_doc, encoding="utf-8")

        cmd = [
            str(browser),
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            "--hide-scrollbars",
            "--default-background-color=00000000",
            f"--force-device-scale-factor={SCALE_FACTOR}",
            f"--window-size={w},{h}",
            f"--user-data-dir={profile_dir}",
            f"--screenshot={png_path}",
            html_file.as_uri(),
        ]
        result = subprocess.run(cmd, capture_output=True, text=True, check=False)
        if result.returncode != 0 or not png_path.exists():
            raise RuntimeError(
                f"Failed to render {svg_path.name} (exit {result.returncode}): {result.stderr}"
            )

    expected_w, expected_h = w * SCALE_FACTOR, h * SCALE_FACTOR
    with Image.open(png_path) as img:
        if img.size != (expected_w, expected_h):
            # Crop cleanly if Chrome added any extra window margin, or resize if slightly off
            if img.width >= expected_w and img.height >= expected_h:
                img = img.crop((0, 0, expected_w, expected_h))
            else:
                img = img.resize((expected_w, expected_h), Image.Resampling.LANCZOS)
            img.save(png_path, format="PNG")

    return expected_w, expected_h


def verify_png(png_path: Path, expect_transparent: bool) -> dict[str, object]:
    """Verify rendered PNG is non-blank, exact, and preserves alpha when expected."""
    with Image.open(png_path) as img:
        stat = ImageStat.Stat(img)
        if sum(stat.stddev) <= 0:
            raise AssertionError(f"Rendered PNG appears blank: {png_path.name}")

        if expect_transparent:
            if img.mode != "RGBA":
                raise AssertionError(f"Expected RGBA mode for {png_path.name}, got {img.mode}")
            corners = [
                img.getpixel((0, 0))[3],
                img.getpixel((img.width - 1, 0))[3],
                img.getpixel((0, img.height - 1))[3],
                img.getpixel((img.width - 1, img.height - 1))[3],
            ]
            if any(alpha != 0 for alpha in corners):
                raise AssertionError(
                    f"Expected transparent corners for {png_path.name}, got alphas {corners}"
                )

        return {"size": img.size, "mode": img.mode}


def export_standard_icons() -> list[Path]:
    """Create standard multi-size icon exports in design/png/icons/."""
    ICONS_DIR.mkdir(parents=True, exist_ok=True)
    dark_src = PNG_DIR / "08-brand-icon-dark.png"
    trans_src = PNG_DIR / "10-brand-icon-transparent.png"

    exported: list[Path] = []
    dark_sizes = [
        ("favicon-32x32.png", 32),
        ("icon-64x64.png", 64),
        ("apple-touch-icon-180x180.png", 180),
        ("icon-192x192.png", 192),
        ("icon-512x512.png", 512),
    ]
    with Image.open(dark_src) as base_dark:
        for name, size in dark_sizes:
            out = ICONS_DIR / name
            resized = base_dark.resize((size, size), Image.Resampling.LANCZOS)
            resized.save(out, format="PNG")
            exported.append(out)

    with Image.open(trans_src) as base_trans:
        out_trans = ICONS_DIR / "icon-transparent-512x512.png"
        resized_trans = base_trans.resize((512, 512), Image.Resampling.LANCZOS)
        resized_trans.save(out_trans, format="PNG")
        exported.append(out_trans)

    return exported


def convert_directory(svg_dir: Path, png_dir: Path, include_icons: bool = True) -> None:
    browser = find_browser()
    png_dir.mkdir(parents=True, exist_ok=True)
    svg_files = sorted(svg_dir.glob("*.svg"))
    if not svg_files:
        raise FileNotFoundError(f"No SVG files found in {svg_dir}")

    print(f"Using renderer: {browser}")
    for svg_path in svg_files:
        png_path = png_dir / f"{svg_path.stem}.png"
        render_svg_to_png(browser, svg_path, png_path)
        expect_trans = "transparent" in svg_path.stem
        info = verify_png(png_path, expect_trans)
        print(f"  [OK] {png_path.name:<42} {info['size'][0]}x{info['size'][1]} ({info['mode']})")

    if include_icons:
        icon_paths = export_standard_icons()
        for icon_path in icon_paths:
            with Image.open(icon_path) as im:
                print(f"  [ICON] {icon_path.name:<34} {im.size[0]}x{im.size[1]} ({im.mode})")
        print(f"\nConverted {len(svg_files)} SVGs and exported {len(icon_paths)} sized icons.")
    else:
        print(f"\nConverted {len(svg_files)} SVGs to {png_dir}.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Convert SVGs to 2x PNGs via headless Chrome.")
    parser.add_argument(
        "--base-dir",
        type=Path,
        default=ROOT,
        help="Base directory containing svg/ and receiving png/ (default: design/).",
    )
    parser.add_argument(
        "--no-icons",
        action="store_true",
        help="Skip generating multi-size icons in png/icons/.",
    )
    args = parser.parse_args()
    base = args.base_dir.resolve()
    convert_directory(base / "svg", base / "png", include_icons=not args.no_icons)


if __name__ == "__main__":
    main()
