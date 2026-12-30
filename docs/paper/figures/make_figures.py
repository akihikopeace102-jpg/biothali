#!/usr/bin/env python3
"""Generate the three BioThali paper figures from real engine output.

Data source: docs/paper/figures/paper_metrics.json, written by
`npx vite-node scripts/paper_metrics.ts` using src/lib/*.ts.
Each figure is written as a vector PDF and a 250 dpi PNG.
"""
from __future__ import annotations

import json
import os
import subprocess
from pathlib import Path

from reportlab.lib.colors import Color, HexColor, white
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parent
METRICS = ROOT / "paper_metrics.json"
FOOTNOTE = "Generated from BioThali deterministic educational model; not clinical measurements."

# Locate DejaVu Sans in common Linux, Termux, and macOS locations. Override with
# BIOTHALI_FONT_DIR if the fonts live somewhere else.
def find_font_dir() -> Path:
    candidates = [
        os.environ.get("BIOTHALI_FONT_DIR"),
        "/data/data/com.termux/files/usr/share/fonts/TTF",
        "/usr/share/fonts/TTF",
        "/usr/share/fonts/truetype/dejavu",
        "/usr/local/share/fonts",
        "/Library/Fonts",
    ]
    for candidate in candidates:
        if not candidate:
            continue
        folder = Path(candidate)
        if (folder / "DejaVuSans.ttf").is_file() and (folder / "DejaVuSans-Bold.ttf").is_file():
            return folder
    raise SystemExit("DejaVuSans.ttf and DejaVuSans-Bold.ttf were not found; set BIOTHALI_FONT_DIR.")


FONT_DIR = find_font_dir()
FONT_REG = "BioThaliSans"
FONT_BOLD = "BioThaliSansBold"
pdfmetrics.registerFont(TTFont(FONT_REG, str(FONT_DIR / "DejaVuSans.ttf")))
pdfmetrics.registerFont(TTFont(FONT_BOLD, str(FONT_DIR / "DejaVuSans-Bold.ttf")))

INK = HexColor("#1D1D1F")
MUTED = HexColor("#6E6E73")
GREEN = HexColor("#1B6B4F")
GREEN_LIGHT = HexColor("#8FBBA9")
GREEN_PALE = HexColor("#DCE8E2")
AMBER = HexColor("#B45309")
HAIRLINE = HexColor("#D9D9DE")
GRID = HexColor("#ECECEF")
RAW_BAR = HexColor("#CBD8D2")

PAGE_W = 6.5 * 72.0


def sw(text: str, font: str, size: float) -> float:
    return pdfmetrics.stringWidth(text, font, size)


def draw_text(c: canvas.Canvas, x: float, y: float, text: str, font: str = FONT_REG,
              size: float = 8.0, color: Color = INK, align: str = "left") -> None:
    c.setFillColor(color)
    c.setFont(font, size)
    if align == "right":
        c.drawRightString(x, y, text)
    elif align == "center":
        c.drawCentredString(x, y, text)
    else:
        c.drawString(x, y, text)


def fmt(value: float, digits: int = 2) -> str:
    return f"{value:.{digits}f}"


def wrap_text(text: str, font: str, size: float, max_width: float) -> list[str]:
    words = text.split(" ")
    lines: list[str] = []
    current = ""
    for word in words:
        trial = word if not current else f"{current} {word}"
        if sw(trial, font, size) <= max_width or not current:
            current = trial
        else:
            lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def footnote(c: canvas.Canvas) -> None:
    draw_text(c, PAGE_W / 2.0, 12.0, FOOTNOTE, FONT_REG, 6.7, MUTED, align="center")


def render_png(pdf_path: Path) -> None:
    png_path = pdf_path.with_suffix(".png")
    cmd = [
        "gs", "-q", "-dNOPAUSE", "-dBATCH", "-sDEVICE=png16m", "-r250",
        "-dTextAlphaBits=4", "-dGraphicsAlphaBits=4",
        f"-sOutputFile={png_path}", str(pdf_path),
    ]
    subprocess.run(cmd, check=True)


def new_canvas(name: str, width: float, height: float) -> tuple[canvas.Canvas, Path]:
    pdf_path = ROOT / name
    c = canvas.Canvas(str(pdf_path), pagesize=(width, height))
    c.setTitle(name.replace("_", " ").replace(".pdf", ""))
    c.setAuthor("BioThali paper generator")
    c.setSubject("Generated from BioThali deterministic educational model; not clinical measurements.")
    c.setFillColor(white)
    c.rect(0, 0, width, height, stroke=0, fill=1)
    return c, pdf_path


def clip_text(text: str, font: str, size: float, width: float) -> str:
    if sw(text, font, size) <= width:
        return text
    suffix = "..."
    while text and sw(text + suffix, font, size) > width:
        text = text[:-1]
    return text + suffix


# ---------------------------------------------------------------------------
# Figure 1: raw iron vs absorbed iron range across five real meal configs.
# ---------------------------------------------------------------------------
def make_fig1(data: dict) -> None:
    height = 3.65 * 72.0
    c, pdf_path = new_canvas("fig1_bioavailability_comparison.pdf", PAGE_W, height)
    cases = data["fig1"]
    n = len(cases)

    label_right = 138.0
    label_left = 10.0
    label_width = label_right - label_left
    raw_x0, raw_x1 = 148.0, 292.0
    abs_x0, abs_x1 = 316.0, 458.0
    raw_max = 6.0
    abs_max = 0.9
    plot_bottom = 68.0
    plot_top = 212.0
    row_step = 27.0
    first_y = 197.0
    bar_h = 9.0

    # Panel headings.
    draw_text(c, raw_x0, 238.0, "(a) Raw iron on plate (mg)", FONT_BOLD, 8.2)
    draw_text(c, abs_x0, 238.0, "(b) Absorbed iron (mg)", FONT_BOLD, 8.2)
    draw_text(c, raw_x0, 226.0, "Total iron per meal", FONT_REG, 6.8, MUTED)
    draw_text(c, abs_x0, 226.0, "Dot: midpoint; whisker: conservative range", FONT_REG, 6.8, MUTED)

    # Vertical gridlines, ticks, and panel titles.
    for x0, x1, xmax, ticks in (
        (raw_x0, raw_x1, raw_max, [0, 2, 4, 6]),
        (abs_x0, abs_x1, abs_max, [0.0, 0.3, 0.6, 0.9]),
    ):
        for tick in ticks:
            x = x0 + (tick / xmax) * (x1 - x0)
            c.setStrokeColor(GRID)
            c.setLineWidth(0.5)
            c.line(x, plot_bottom, x, plot_top)
            label = f"{tick:.1f}" if isinstance(tick, float) else str(tick)
            draw_text(c, x, plot_bottom - 11.0, label, FONT_REG, 6.8, MUTED, align="center")
        c.setStrokeColor(HAIRLINE)
        c.setLineWidth(0.7)
        c.line(x0, plot_bottom, x1, plot_bottom)
        c.line(x0, plot_bottom, x0, plot_top)

    draw_text(c, (raw_x0 + raw_x1) / 2.0, 43.0, "Iron (mg per meal)", FONT_REG, 7.0, MUTED, align="center")
    draw_text(c, (abs_x0 + abs_x1) / 2.0, 43.0, "Absorbed iron (mg per meal)", FONT_REG, 7.0, MUTED, align="center")

    for index, case in enumerate(cases):
        r = case["result"]
        y_center = first_y - index * row_step
        label = case["label"]
        lines = wrap_text(label, FONT_REG, 7.0, label_width)
        if len(lines) > 2:
            lines = [lines[0], " ".join(lines[1:])]
        for li, line in enumerate(lines[:2]):
            draw_text(c, label_left, y_center + 4.0 - li * 8.2, clip_text(line, FONT_REG, 7.0, label_width), FONT_REG, 7.0, INK)
        prep = "soaked/sprouted" if case["input"]["prepMethod"] == "soaked_sprouted" else "regular"
        bev = case["input"]["beverage"]
        bev_text = "no drink" if bev == "none" else ("with chai" if bev == "chai" else ("with coffee" if bev == "coffee" else "with milk"))
        sub = f"{prep}, {bev_text}; INR {r['totalCostInr']:g}"
        draw_text(c, label_left, y_center - 10.5, sub, FONT_REG, 6.3, MUTED)

        raw = r["totalRawIronMg"]
        raw_end = raw_x0 + (raw / raw_max) * (raw_x1 - raw_x0)
        c.setFillColor(RAW_BAR)
        c.setStrokeColor(RAW_BAR)
        c.roundRect(raw_x0, y_center - bar_h / 2.0, max(1.0, raw_end - raw_x0), bar_h, 1.5, stroke=0, fill=1)
        draw_text(c, raw_end + 3.0, y_center - 2.3, fmt(raw, 2), FONT_REG, 6.8, INK)

        mid = r["estAbsorbedMidMg"]
        low = r["estAbsorbedMinMg"]
        high = r["estAbsorbedMaxMg"]
        x_mid = abs_x0 + (mid / abs_max) * (abs_x1 - abs_x0)
        x_low = abs_x0 + (low / abs_max) * (abs_x1 - abs_x0)
        x_high = abs_x0 + (high / abs_max) * (abs_x1 - abs_x0)
        c.setFillColor(GREEN_PALE)
        c.setStrokeColor(GREEN_PALE)
        c.roundRect(abs_x0, y_center - 3.0, max(1.0, x_mid - abs_x0), 6.0, 1.2, stroke=0, fill=1)
        c.setStrokeColor(GREEN)
        c.setLineWidth(1.2)
        c.line(x_low, y_center, x_high, y_center)
        c.setLineWidth(0.9)
        c.line(x_low, y_center - 3.5, x_low, y_center + 3.5)
        c.line(x_high, y_center - 3.5, x_high, y_center + 3.5)
        c.setFillColor(GREEN)
        c.circle(x_mid, y_center, 2.3, stroke=0, fill=1)
        draw_text(c, x_mid, y_center + 6.5, fmt(mid, 3), FONT_REG, 6.7, GREEN, align="center")

    footnote(c)
    c.showPage()
    c.save()
    render_png(pdf_path)


# ---------------------------------------------------------------------------
# Figure 2: optimal absorbed iron vs daily budget for three diets.
# ---------------------------------------------------------------------------
def make_fig2(data: dict) -> None:
    height = 3.8 * 72.0
    c, pdf_path = new_canvas("fig2_budget_curve.pdf", PAGE_W, height)
    series = data["fig2"]

    x0, x1 = 46.0, 458.0
    y0, y1 = 57.0, 218.0
    bmin, bmax = 40.0, 250.0
    ymin, ymax = 0.0, 2.0

    def px(budget: float) -> float:
        return x0 + ((budget - bmin) / (bmax - bmin)) * (x1 - x0)

    def py(value: float) -> float:
        return y0 + ((value - ymin) / (ymax - ymin)) * (y1 - y0)

    draw_text(c, x0, 250.0, "Optimal estimated absorbed iron by daily food budget", FONT_BOLD, 9.0)
    draw_text(c, x0, 238.0, "Default illustrative prices; 3-meal plans; adolescent girl lens (planning reference 1.8 mg/day)",
              FONT_REG, 6.8, MUTED)
    draw_text(c, x0, 228.0, "Open markers at INR 40 and 50: cheapest plan costs INR 52, so those returns are over budget.",
              FONT_REG, 6.8, AMBER)

    # Grid and axes.
    for tick in [0.0, 0.5, 1.0, 1.5, 2.0]:
        y = py(tick)
        c.setStrokeColor(GRID)
        c.setLineWidth(0.5)
        c.line(x0, y, x1, y)
        draw_text(c, x0 - 5.0, y - 2.3, f"{tick:.1f}", FONT_REG, 6.8, MUTED, align="right")
    for budget in [40, 70, 100, 130, 160, 190, 220, 250]:
        x = px(budget)
        c.setStrokeColor(GRID)
        c.setLineWidth(0.5)
        c.line(x, y0, x, y1)
        draw_text(c, x, y0 - 10.5, str(budget), FONT_REG, 6.8, MUTED, align="center")
    c.setStrokeColor(HAIRLINE)
    c.setLineWidth(0.7)
    c.line(x0, y0, x1, y0)
    c.line(x0, y0, x0, y1)

    # 1.8 mg/day planning reference.
    y_ref = py(1.8)
    c.setStrokeColor(AMBER)
    c.setLineWidth(0.9)
    c.setDash(3, 2)
    c.line(x0, y_ref, x1, y_ref)
    c.setDash()
    draw_text(c, x1 - 2.0, y_ref + 3.0, "planning reference 1.8 mg/day", FONT_REG, 6.4, AMBER, align="right")

    draw_text(c, (x0 + x1) / 2.0, 30.0, "Daily food budget (INR)", FONT_REG, 7.4, MUTED, align="center")
    c.saveState()
    c.translate(13.0, (y0 + y1) / 2.0)
    c.rotate(90)
    draw_text(c, 0.0, 0.0, "Estimated absorbed iron (mg per day)", FONT_REG, 7.4, MUTED, align="center")
    c.restoreState()

    styles = {
        "vegetarian": {"color": GREEN, "dash": None, "marker": "circle", "width": 2.0, "label": "Vegetarian"},
        "eggetarian": {"color": AMBER, "dash": (4, 2), "marker": "square", "width": 1.5, "label": "Eggetarian"},
        "mixed": {"color": HexColor("#345995"), "dash": None, "marker": "triangle", "width": 1.5, "label": "Mixed"},
    }

    for diet_key in ["vegetarian", "eggetarian", "mixed"]:
        entry = next(item for item in series if item["diet"] == diet_key)
        style = styles[diet_key]
        points = entry["points"]
        c.setStrokeColor(style["color"])
        c.setLineWidth(style["width"])
        if style["dash"]:
            c.setDash(*style["dash"])
        else:
            c.setDash()
        p = c.beginPath()
        for idx, point in enumerate(points):
            x, y = px(point["budget"]), py(point["totalEstAbsorbedMidMg"])
            if idx == 0:
                p.moveTo(x, y)
            else:
                p.lineTo(x, y)
        c.drawPath(p, stroke=1, fill=0)
        c.setDash()
        for point in points:
            x, y = px(point["budget"]), py(point["totalEstAbsorbedMidMg"])
            feasible = point["withinBudget"]
            c.setStrokeColor(style["color"])
            c.setFillColor(style["color"] if feasible else white)
            c.setLineWidth(1.0)
            if style["marker"] == "circle":
                c.circle(x, y, 2.0, stroke=1, fill=1)
            elif style["marker"] == "square":
                c.rect(x - 1.9, y - 1.9, 3.8, 3.8, stroke=1, fill=1)
            else:
                path = c.beginPath()
                path.moveTo(x, y + 2.4)
                path.lineTo(x - 2.3, y - 1.9)
                path.lineTo(x + 2.3, y - 1.9)
                path.close()
                c.drawPath(path, stroke=1, fill=1)

    # Mark the shared over-budget fallback points once, clearly.
    for budget, value in [(40, 1.22), (50, 1.22)]:
        x, y = px(budget), py(value)
        c.setFillColor(white)
        c.setStrokeColor(AMBER)
        c.setLineWidth(1.2)
        c.circle(x, y, 3.6, stroke=1, fill=1)

    # Legend in the empty lower-right region.
    lx, ly = 332.0, 67.0
    c.setFillColor(white)
    c.setStrokeColor(HAIRLINE)
    c.setLineWidth(0.6)
    c.roundRect(lx, ly, 115.0, 48.0, 3.0, stroke=1, fill=1)
    for i, key in enumerate(["vegetarian", "eggetarian", "mixed"]):
        style = styles[key]
        yy = ly + 36.0 - i * 13.0
        c.setStrokeColor(style["color"])
        c.setLineWidth(style["width"])
        if style["dash"]:
            c.setDash(*style["dash"])
        else:
            c.setDash()
        c.line(lx + 7.0, yy + 2.0, lx + 22.0, yy + 2.0)
        c.setDash()
        c.setFillColor(style["color"])
        if style["marker"] == "circle":
            c.circle(lx + 14.5, yy + 2.0, 2.0, stroke=0, fill=1)
        elif style["marker"] == "square":
            c.rect(lx + 12.6, yy + 0.1, 3.8, 3.8, stroke=0, fill=1)
        else:
            p = c.beginPath()
            p.moveTo(lx + 14.5, yy + 4.4)
            p.lineTo(lx + 12.2, yy + 0.1)
            p.lineTo(lx + 16.8, yy + 0.1)
            p.close()
            c.drawPath(p, stroke=0, fill=1)
        draw_text(c, lx + 27.0, yy, style["label"], FONT_REG, 7.2, INK)

    footnote(c)
    c.showPage()
    c.save()
    render_png(pdf_path)


# ---------------------------------------------------------------------------
# Figure 3: prep, Vitamin C tier, and beverage sensitivity on non-heme uptake.
# ---------------------------------------------------------------------------
def make_fig3(data: dict) -> None:
    height = 4.95 * 72.0
    c, pdf_path = new_canvas("fig3_sensitivity_vitc_tea.pdf", PAGE_W, height)

    x0, x1 = 154.0, 360.0
    value_x = 366.0
    label_right = 146.0

    panels = [
        {
            "title": "(a) Prep method: Kala chana + wheat roti, regular vs soaked or sprouted; no drink",
            "rows": [
                ("Regular", data["fig3"]["prep"][0]["result"]["effectivePctMid"]),
                ("Soaked or sprouted", data["fig3"]["prep"][1]["result"]["effectivePctMid"]),
            ],
            "xmax": 8.0,
            "ticks": [0, 2, 4, 6, 8],
            "relative": True,
            "baseline_index": 0,
        },
        {
            "title": "(b) Vitamin C tier: Toor dal + wheat roti, regular, no drink; source added as shown",
            "rows": [
                (
                    f"No added source ({data['fig3']['vitaminC'][0]['result']['totalVitaminCMg']:g} mg)",
                    data["fig3"]["vitaminC"][0]["result"]["effectivePctMid"],
                ),
                (
                    f"+ Methi ({data['fig3']['vitaminC'][1]['result']['totalVitaminCMg']:g} mg)",
                    data["fig3"]["vitaminC"][1]["result"]["effectivePctMid"],
                ),
                (
                    f"+ Lemon ({data['fig3']['vitaminC'][2]['result']['totalVitaminCMg']:g} mg)",
                    data["fig3"]["vitaminC"][2]["result"]["effectivePctMid"],
                ),
                (
                    f"+ Lemon + tomato ({data['fig3']['vitaminC'][3]['result']['totalVitaminCMg']:g} mg)",
                    data["fig3"]["vitaminC"][3]["result"]["effectivePctMid"],
                ),
                (
                    f"+ Amla ({data['fig3']['vitaminC'][4]['result']['totalVitaminCMg']:g} mg)",
                    data["fig3"]["vitaminC"][4]["result"]["effectivePctMid"],
                ),
            ],
            "xmax": 12.0,
            "ticks": [0, 2, 4, 6, 8, 10, 12],
            "relative": True,
            "baseline_index": 0,
        },
        {
            "title": "(c) Beverage: Toor dal + wheat roti + lemon, regular; drink varied",
            "rows": [
                ("No drink", data["fig3"]["beverage"][0]["result"]["effectivePctMid"]),
                ("Chai", data["fig3"]["beverage"][1]["result"]["effectivePctMid"]),
                ("Coffee", data["fig3"]["beverage"][2]["result"]["effectivePctMid"]),
                ("Milk", data["fig3"]["beverage"][3]["result"]["effectivePctMid"]),
            ],
            "xmax": 8.0,
            "ticks": [0, 2, 4, 6, 8],
            "relative": True,
            "baseline_index": 0,
        },
    ]

    y_cursor = height - 20.0
    bar_height = 9.0
    row_step = 17.0

    for panel in panels:
        draw_text(c, 10.0, y_cursor, panel["title"], FONT_BOLD, 7.6, INK)
        bars_top = y_cursor - 18.0
        rows = panel["rows"]
        base_val = rows[panel["baseline_index"]][1]
        bottom_y = bars_top - (len(rows) - 1) * row_step - 10.0

        # vertical grid and tick labels
        for tick in panel["ticks"]:
            x = x0 + (tick / panel["xmax"]) * (x1 - x0)
            c.setStrokeColor(GRID)
            c.setLineWidth(0.5)
            c.line(x, bottom_y, x, bars_top + 5.0)
            draw_text(c, x, bottom_y - 9.0, str(tick), FONT_REG, 6.7, MUTED, align="center")
        c.setStrokeColor(HAIRLINE)
        c.setLineWidth(0.7)
        c.line(x0, bottom_y, x1, bottom_y)
        c.line(x0, bottom_y, x0, bars_top + 5.0)

        for i, (label, value) in enumerate(rows):
            y_center = bars_top - i * row_step
            draw_text(c, label_right, y_center - 2.5, clip_text(label, FONT_REG, 7.1, label_right - 8.0),
                      FONT_REG, 7.1, INK, align="right")
            bar_w = max(1.0, (value / panel["xmax"]) * (x1 - x0))
            c.setFillColor(GREEN if value >= base_val else GREEN_LIGHT)
            c.setStrokeColor(GREEN if value >= base_val else GREEN_LIGHT)
            c.roundRect(x0, y_center - bar_height / 2.0, bar_w, bar_height, 1.3, stroke=0, fill=1)
            text = f"{value:.2f}%"
            if panel["relative"]:
                if i == panel["baseline_index"]:
                    delta = ""
                else:
                    rel = (value - base_val) / base_val * 100.0
                    sign = "+" if rel >= 0 else ""
                    delta = f" ({sign}{rel:.0f}%)"
                text = f"{value:.2f}%{delta}"
            draw_text(c, value_x, y_center - 2.5, text, FONT_REG, 7.0, MUTED if i != panel["baseline_index"] else INK)

        y_cursor = bottom_y - 28.0

    draw_text(c, (x0 + x1) / 2.0, 25.0, "Estimated non-heme iron uptake (% of non-heme iron in meal)", FONT_REG, 7.2, MUTED, align="center")
    footnote(c)
    c.showPage()
    c.save()
    render_png(pdf_path)


def main() -> None:
    data = json.loads(METRICS.read_text(encoding="utf-8"))
    make_fig1(data)
    make_fig2(data)
    make_fig3(data)
    print("generated figures in", ROOT)


if __name__ == "__main__":
    main()
