#!/usr/bin/env python3
"""
生成 GridPulse (Codegeist 2026) Devpost 3:2 (1500x1000) 纯英文展示图包与 GitHub docs/images 脱敏截图：
- 从 /tmp/gridpulse-demo-rec/raw-0{1..4}-*.png 裁掉顶部 121px Chrome 浏览器栏；
- 更新 docs/images/01-weather-command-hub.png、02-issue-weather-guard.png、03-rovo-field-dispatcher.png；
- 输出 out/devpost-media/00-thumbnail-cover-3x2.png 及 01..04-*-3x2.png（全部严格 1500x1000 3:2 比例，< 5MB）。
"""

import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT_DIR = Path(__file__).resolve().parent.parent
WORK_DIR = Path("/tmp/gridpulse-demo-rec")
DOCS_IMG_DIR = ROOT_DIR / "docs" / "images"
OUT_DIR = ROOT_DIR / "out" / "devpost-media"

TOP_CHROME = 121
BOTTOM_TRIM = 4
CARD_W, CARD_H = 1500, 1000


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    candidates = (
        [
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
            "/System/Library/Fonts/SFNS.ttf",
            "/System/Library/Fonts/Helvetica.ttc",
        ]
        if bold
        else [
            "/System/Library/Fonts/Supplemental/Arial.ttf",
            "/System/Library/Fonts/SFNS.ttf",
            "/System/Library/Fonts/Helvetica.ttc",
        ]
    )
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size=size)
            except Exception:
                pass
    return ImageFont.load_default()


def crop_browser_chrome(raw_path: Path) -> Image.Image:
    im = Image.open(raw_path).convert("RGB")
    w, h = im.size
    return im.crop((0, TOP_CHROME, w, h - BOTTOM_TRIM))


def add_rounded_shadow_paste(canvas: Image.Image, shot: Image.Image, box_x: int, box_y: int, target_w: int, target_h: int, radius: int = 16) -> None:
    resized = shot.copy()
    resized.thumbnail((target_w, target_h), Image.Resampling.LANCZOS)
    rw, rh = resized.size
    px = box_x + (target_w - rw) // 2
    py = box_y + (target_h - rh) // 2

    shadow = Image.new("RGBA", (rw + 36, rh + 36), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(shadow)
    sdraw.rounded_rectangle([18, 22, rw + 18, rh + 22], radius=radius, fill=(0, 0, 0, 130))
    shadow = shadow.filter(ImageFilter.GaussianBlur(10))
    canvas.paste(shadow, (px - 18, py - 14), shadow)

    mask = Image.new("L", (rw, rh), 0)
    mdraw = ImageDraw.Draw(mask)
    mdraw.rounded_rectangle([0, 0, rw - 1, rh - 1], radius=radius, fill=255)
    canvas.paste(resized, (px, py), mask)

    cdraw = ImageDraw.Draw(canvas)
    cdraw.rounded_rectangle([px, py, px + rw, py + rh], radius=radius, outline=(56, 189, 248), width=2)


def build_framed_gallery_card(shot: Image.Image, step_badge: str, title: str, subtitle: str, out_path: Path) -> None:
    canvas = Image.new("RGB", (CARD_W, CARD_H), (10, 22, 38))
    draw = ImageDraw.Draw(canvas)

    draw.rectangle([0, 0, CARD_W, 7], fill=(14, 165, 233))

    f_badge = load_font(18, bold=True)
    f_title = load_font(34, bold=True)
    f_sub = load_font(20, bold=False)

    bb = draw.textbbox((0, 0), step_badge, font=f_badge)
    bw = (bb[2] - bb[0]) + 34
    draw.rounded_rectangle([48, 28, 48 + bw, 62], radius=17, fill=(15, 48, 76), outline=(56, 189, 248), width=1)
    draw.text((65, 35), step_badge, font=f_badge, fill=(186, 230, 253))

    f_rt = load_font(20, bold=True)
    rt = "GridPulse  ·  Codegeist 2026"
    rbb = draw.textbbox((0, 0), rt, font=f_rt)
    draw.text((CARD_W - 48 - (rbb[2] - rbb[0]), 34), rt, font=f_rt, fill=(148, 179, 204))

    draw.text((48, 76), title, font=f_title, fill=(248, 250, 252))
    draw.text((48, 120), subtitle, font=f_sub, fill=(173, 205, 228))

    add_rounded_shadow_paste(canvas, shot, 48, 166, CARD_W - 96, 790, radius=14)
    canvas.save(out_path, format="PNG", optimize=True)


def build_hero_thumbnail(cmd_shot: Image.Image, out_path: Path) -> None:
    canvas = Image.new("RGB", (CARD_W, CARD_H), (10, 22, 38))
    draw = ImageDraw.Draw(canvas)

    draw.rectangle([0, 0, CARD_W, 10], fill=(14, 165, 233))
    draw.rounded_rectangle([44, 44, CARD_W - 44, CARD_H - 44], radius=24, fill=(15, 33, 58), outline=(41, 102, 150), width=2)

    f_eyebrow = load_font(20, bold=True)
    f_title = load_font(64, bold=True)
    f_sub = load_font(25, bold=False)
    f_pill = load_font(18, bold=True)

    eyebrow = "ATLASSIAN CODEGEIST 2026   ·   PURE FORGE + TEAMWORK GRAPH + ROVO"
    ebb = draw.textbbox((0, 0), eyebrow, font=f_eyebrow)
    ew = (ebb[2] - ebb[0]) + 44
    ex = (CARD_W - ew) // 2
    draw.rounded_rectangle([ex, 76, ex + ew, 116], radius=20, fill=(16, 52, 86), outline=(56, 189, 248), width=1)
    draw.text((ex + 22, 85), eyebrow, font=f_eyebrow, fill=(186, 230, 253))

    title = "GridPulse"
    tbb = draw.textbbox((0, 0), title, font=f_title)
    draw.text(((CARD_W - (tbb[2] - tbb[0])) // 2, 134), title, font=f_title, fill=(255, 255, 255))

    sub = "Live Open-Meteo & NOAA Weather Safety, Teamwork Graph Hub & SHA-256 Force Majeure Audits"
    sbb = draw.textbbox((0, 0), sub, font=f_sub)
    draw.text(((CARD_W - (sbb[2] - sbb[0])) // 2, 214), sub, font=f_sub, fill=(203, 223, 240))

    pills = [
        "100% Pure Forge Node 24",
        "Teamwork Graph",
        "Native Rovo Agent",
        "Live Open-Meteo & NOAA",
        "Zero External Keys",
    ]
    pws = [draw.textbbox((0, 0), p, font=f_pill)[2] + 32 for p in pills]
    gap = 14
    total_w = sum(pws) + gap * (len(pills) - 1)
    px = (CARD_W - total_w) // 2
    for p, pw in zip(pills, pws):
        draw.rounded_rectangle([px, 264, px + pw, 304], radius=18, fill=(18, 56, 92), outline=(56, 189, 248), width=1)
        bb = draw.textbbox((0, 0), p, font=f_pill)
        draw.text((px + (pw - (bb[2] - bb[0])) // 2, 274), p, font=f_pill, fill=(224, 242, 254))
        px += pw + gap

    add_rounded_shadow_paste(canvas, cmd_shot, 84, 336, CARD_W - 168, 594, radius=14)
    canvas.save(out_path, format="PNG", optimize=True)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    DOCS_IMG_DIR.mkdir(parents=True, exist_ok=True)

    raw_01 = WORK_DIR / "raw-01-weather-hub.png"
    raw_02 = WORK_DIR / "raw-02-scan-reschedule.png"
    raw_03 = WORK_DIR / "raw-03-issue-guard.png"
    raw_04 = WORK_DIR / "raw-04-rovo-dispatcher.png"

    for p in (raw_01, raw_02, raw_03, raw_04):
        if not p.exists():
            raise SystemExit(f"Missing raw screenshot: {p}")

    c1 = crop_browser_chrome(raw_01)
    c2 = crop_browser_chrome(raw_02)
    c3 = crop_browser_chrome(raw_03)
    c4 = crop_browser_chrome(raw_04)

    c1.save(DOCS_IMG_DIR / "01-weather-command-hub.png", optimize=True)
    c3.save(DOCS_IMG_DIR / "02-issue-weather-guard.png", optimize=True)
    c4.save(DOCS_IMG_DIR / "03-rovo-field-dispatcher.png", optimize=True)

    build_hero_thumbnail(c1, OUT_DIR / "00-thumbnail-cover-3x2.png")
    build_framed_gallery_card(
        c1,
        "1 / 4  ·  JIRA PROJECT PAGE + TEAMWORK GRAPH",
        "Field Weather Safety & Teamwork Graph Hub",
        "One-click 5-site seeding, live Open-Meteo & NOAA NWS scoring (HOLD 93/100), and atlassian:document bulletins.",
        OUT_DIR / "01-weather-command-hub-3x2.png",
    )
    build_framed_gallery_card(
        c2,
        "2 / 4  ·  LIVE COORDINATE SCANNER & RESCHEDULING",
        "Global Ad-Hoc Weather Triage & One-Click Jira Reschedule",
        "Scans 72h forecasts for the next 4h safe UTC window, updates Jira Due Date, and logs SHA-256 Force Majeure evidence.",
        OUT_DIR / "02-scan-and-reschedule-3x2.png",
    )
    build_framed_gallery_card(
        c3,
        "3 / 4  ·  JIRA ISSUE PANEL + BACKEND TEAMWORK GRAPH",
        "Inline Ticket Weather Guard & Live Teamwork Graph Context",
        "Native UI Kit 2 issue panel with OSHA/ACI/IEEE limits, live asUser().requestTeamworkGraph() telemetry, and SHA-256 hash.",
        OUT_DIR / "03-issue-weather-guard-3x2.png",
    )
    build_framed_gallery_card(
        c4,
        "4 / 4  ·  NATIVE FORGE ROVO AGENT (3 ACTIONS)",
        "Live @GridPulse Field Dispatcher in Rovo Chat",
        "Deterministic Forge Rovo actions citing IEEE 516 wind ceilings, live NOAA alerts, and safe 4-hour reschedule windows.",
        OUT_DIR / "04-rovo-dispatcher-3x2.png",
    )

    for p in sorted(OUT_DIR.glob("*.png")):
        im = Image.open(p)
        print(f"[OK] {p.name}: {im.size} ({p.stat().st_size / 1024:.1f} KB)")
    for p in sorted(DOCS_IMG_DIR.glob("*.png")):
        im = Image.open(p)
        print(f"[OK] docs/images/{p.name}: {im.size} ({p.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
