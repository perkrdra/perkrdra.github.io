#!/usr/bin/env python3
"""Bygger egne sider for hver kalkulator, sitemap.xml og SEO-metadata.

index.html er kilden for alle kalkulatorene. Etter at du har endret en
kalkulator i index.html, eller tekstene i tools/pages.json, kjører du:

    python3 tools/build.py

Skriptet
  * fyller inn SEO-blokken (tittel, beskrivelse, Open Graph, strukturerte
    data) i <head> på forsiden,
  * fyller inn lenkeoversikten over alle kalkulatorer nederst på forsiden,
  * lager /<slug>/index.html for hver kalkulator i tools/pages.json,
  * lager sitemap.xml.

Det trengs ingen andre pakker enn Python 3.
"""

from __future__ import annotations

import datetime as _dt
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE_URL = "https://prosentregning.no"
SITE_NAME = "Prosentregning.no"
OG_IMAGE = f"{SITE_URL}/assets/og-image.png"

HOME_TITLE = "Prosentkalkulator – regn ut prosent på sekunder | Prosentregning.no"
HOME_DESCRIPTION = (
    "Prosentkalkulator: regn ut prosent av et tall, MVA, rabatt, prosentøkning, "
    "lønn, skatt, renter og sparing. Svaret kommer mens du skriver."
)

HUB_LABELS = {
    "prosent": "Prosent",
    "lonn-skatt": "Lønn og skatt",
    "sparing-renter": "Sparing og renter",
    "oppgaver": "Lær om prosent",
}

SEO_START = "<!-- SEO:START"
SEO_END = "<!-- SEO:END -->"
INDEX_START = "<!-- CALCULATOR-INDEX:START -->"
INDEX_END = "<!-- CALCULATOR-INDEX:END -->"


def esc(value: str) -> str:
    return html.escape(value, quote=True)


def json_ld(data: dict) -> str:
    text = json.dumps(data, ensure_ascii=False, indent=2).replace("</", "<\\/")
    text = "\n".join("      " + line for line in text.splitlines())
    return f'    <script type="application/ld+json">\n{text}\n    </script>'


def head_block(title: str, description: str, url: str, structured: list[dict]) -> str:
    lines = [
        f"    <title>{esc(title)}</title>",
        f'    <meta name="description" content="{esc(description)}" />',
        f'    <link rel="canonical" href="{esc(url)}" />',
        '    <meta name="theme-color" content="#f9a66c" />',
        '    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />',
        '    <link rel="icon" href="/favicon.ico" />',
        '    <meta property="og:type" content="website" />',
        f'    <meta property="og:site_name" content="{SITE_NAME}" />',
        '    <meta property="og:locale" content="nb_NO" />',
        f'    <meta property="og:title" content="{esc(title)}" />',
        f'    <meta property="og:description" content="{esc(description)}" />',
        f'    <meta property="og:url" content="{esc(url)}" />',
        f'    <meta property="og:image" content="{OG_IMAGE}" />',
        '    <meta property="og:image:width" content="1200" />',
        '    <meta property="og:image:height" content="630" />',
        '    <meta property="og:image:alt" content="Prosentregning.no – prosentkalkulatorer" />',
        '    <meta name="twitter:card" content="summary_large_image" />',
        f'    <meta name="twitter:title" content="{esc(title)}" />',
        f'    <meta name="twitter:description" content="{esc(description)}" />',
        f'    <meta name="twitter:image" content="{OG_IMAGE}" />',
    ]
    lines += [json_ld(item) for item in structured]
    return "\n".join(lines)


def replace_between(text: str, start: str, end: str, content: str) -> str:
    i = text.index(start)
    i = text.index("\n", i) + 1  # behold start-markøren (hele linjen)
    j = text.index(end, i)
    j = text.rindex("\n", 0, j) + 1  # behold innrykket foran slutt-markøren
    return text[:i] + (content + "\n" if content else "") + text[j:]


def extract_balanced_div(text: str, start: int) -> str:
    """Returnerer hele <div ...>...</div> som starter på `start`."""
    # HTML-kommentarer telles ikke (en utkommentert <div> skal ikke påvirke balansen).
    masked = re.sub(r"<!--.*?-->", lambda m: " " * len(m.group(0)), text, flags=re.S)
    depth = 0
    for match in re.finditer(r"<div\b|</div>", masked[start:]):
        depth += 1 if match.group(0) == "<div" else -1
        if depth == 0:
            return text[start : start + match.end()]
    raise ValueError("Fant ikke slutten på div-blokken")


def extract_calculator_item(text: str, calculator_id: str) -> str:
    match = re.search(
        r'<div class="calculator(?: [^"]*)?" id="' + re.escape(calculator_id) + '"', text
    )
    if not match:
        raise ValueError(f"Fant ikke kalkulatoren {calculator_id} i index.html")
    # Kortet ligger i nærmeste <div class="item …"> før kalkulatoren (f.eks. «item item-wide»)
    starts = [m.start() for m in re.finditer(r'<div class="item(?: [^"]*)?">', text[: match.start()])]
    if not starts:
        raise ValueError(f"Fant ikke kortet rundt {calculator_id}")
    return extract_balanced_div(text, starts[-1])


def menu_links(text: str) -> list[dict]:
    links = []
    for m in re.finditer(
        r'<a href="#([^"]+)" data-hub="([^"]+)" data-search="([^"]*)"><span class="menu-link-title">([^<]+)</span></a>',
        text,
    ):
        links.append({"id": m.group(1), "hub": m.group(2), "search": m.group(3), "label": m.group(4)})
    return links


def faq_items(text: str) -> list[tuple[str, str]]:
    start = text.index('id="ofte-stilte-spørsmål"')
    block = text[start : text.index('id="faqToggle"', start)]
    items = re.findall(
        r"<summary>(.*?)</summary>\s*<div class=\"faq-body\">(.*?)</div>", block, re.S
    )
    return [(html.unescape(q.strip()), html.unescape(a.strip())) for q, a in items]


def single_pages(pages: list[dict]) -> dict:
    """Sider med én kalkulator, slått opp på kalkulatorens id."""
    return {p["id"]: p for p in pages if "ids" not in p}


def href_for(cid: str, pages: list[dict]) -> str | None:
    """Lenke til en kalkulator: egen side, eller anker på en samleside."""
    single = single_pages(pages).get(cid)
    if single:
        return f"/{single['slug']}/"
    for p in pages:
        if cid in p.get("ids", []):
            return f"/{p['slug']}/#{cid}"
    return None


def page_url(page: dict) -> str:
    return f"{SITE_URL}/{page['slug']}/"


def build_index_section(pages: list[dict], links: list[dict]) -> str:
    by_id = single_pages(pages)
    out = [
        '    <section class="calculator-index" aria-labelledby="calculatorIndexHeading">',
        '      <h2 id="calculatorIndexHeading">Alle kalkulatorer</h2>',
        '      <div class="calculator-index-groups">',
    ]
    for hub, label in HUB_LABELS.items():
        hub_links = [l for l in links if l["hub"] == hub]
        if not hub_links:
            continue
        out.append('        <div class="calculator-index-group">')
        out.append(f"          <h3>{esc(label)}</h3>")
        out.append("          <ul>")
        for link in hub_links:
            page = by_id.get(link["id"])
            href = href_for(link["id"], pages) or f"#{link['id']}"
            name = page["h1"] if page else link["label"]
            out.append(f'            <li><a href="{esc(href)}">{esc(name)}</a></li>')
        out.append("          </ul>")
        out.append("        </div>")
    out += ["      </div>", "    </section>"]
    return "\n".join(out)


def build_home(source: str, pages: list[dict], links: list[dict]) -> str:
    faq = faq_items(source)
    structured = [
        {
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": SITE_NAME,
            "url": f"{SITE_URL}/",
            "inLanguage": "nb-NO",
            "description": HOME_DESCRIPTION,
        },
        {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Prosentkalkulator",
            "url": f"{SITE_URL}/",
            "applicationCategory": "UtilitiesApplication",
            "operatingSystem": "Alle (nettleser)",
            "inLanguage": "nb-NO",
            "isAccessibleForFree": True,
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "NOK"},
        },
        {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                {
                    "@type": "Question",
                    "name": q,
                    "acceptedAnswer": {"@type": "Answer", "text": a},
                }
                for q, a in faq
            ],
        },
    ]
    text = replace_between(
        source, SEO_START, SEO_END, head_block(HOME_TITLE, HOME_DESCRIPTION, f"{SITE_URL}/", structured)
    )
    text = replace_between(text, INDEX_START, INDEX_END, build_index_section(pages, links))
    return text


def slice_between(text: str, start: str, end: str, include_end: bool = False) -> str:
    i = text.index(start)
    j = text.index(end, i) + (len(end) if include_end else 0)
    return text[i:j]


def build_page(source: str, page: dict, pages: list[dict], links: list[dict]) -> str:
    by_id = single_pages(pages)
    hub = next((l["hub"] for l in links if l["id"] == page["id"]), "prosent")
    hub_label = HUB_LABELS.get(hub, "Prosent")
    url = page_url(page)
    title = f"{page['title']} | {SITE_NAME}"

    head = slice_between(source, "<!DOCTYPE html>", "  <body")
    structured = [
        {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": page["h1"],
            "url": url,
            "description": page["description"],
            "applicationCategory": "FinanceApplication" if hub != "prosent" else "UtilitiesApplication",
            "operatingSystem": "Alle (nettleser)",
            "inLanguage": "nb-NO",
            "isAccessibleForFree": True,
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "NOK"},
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Prosentkalkulator", "item": f"{SITE_URL}/"},
                {"@type": "ListItem", "position": 2, "name": page["h1"], "item": url},
            ],
        },
    ]
    head = replace_between(head, SEO_START, SEO_END, head_block(title, page["description"], url, structured))

    header = slice_between(source, '    <div class="search-replace">', '    <section class="quick-calc"')
    header = header.replace('<a href="#top" class="corner-logo" aria-label="Til toppen">', '<a href="/" class="corner-logo" aria-label="Til forsiden">')

    def rewrite_link(m: re.Match) -> str:
        return f'<a href="{href_for(m.group(1), pages) or "/#" + m.group(1)}"'

    header = re.sub(r'<a href="#([^"]+)"', rewrite_link, header)

    item = extract_calculator_item(source, page["id"])
    item = re.sub(
        r"<h2(?:\s[^>]*)?>.*?</h2>",
        lambda m: f'<h1 class="calculator-title">{esc(page["h1"])}</h1>',
        item,
        count=1,
        flags=re.S,
    )

    text_parts = [f"          <p>{esc(p)}</p>" for p in page.get("intro", [])]
    if page.get("formula"):
        text_parts.append("          <h3>Slik regner du</h3>")
        text_parts.append(f"          <p>{esc(page['formula'])}</p>")

    related = [l for l in links if l["hub"] == hub and l["id"] != page["id"] and l["id"] in by_id]
    related_html = "\n".join(
        f'            <li><a href="/{by_id[l["id"]]["slug"]}/">{esc(by_id[l["id"]]["h1"])}</a></li>'
        for l in related
    )

    ad = slice_between(source, '    <div class="bottom-ad-slot">', "    </script>", include_end=True)
    footer = slice_between(source, '    <footer class="site-footer">', "</footer>", include_end=True)

    body = f"""  <body id="top" data-page-calculator="{esc(page['id'])}">
    <canvas id="lamp-anim" class="lamp-anim" aria-hidden="true"></canvas>
{header}
    <nav class="breadcrumbs" aria-label="Brødsmuler">
      <a href="/">Prosentkalkulator</a> <span aria-hidden="true">›</span> <span>{esc(hub_label)}</span> <span aria-hidden="true">›</span> <span aria-current="page">{esc(page['h1'])}</span>
    </nav>

    <main class="container page-main">
      <div class="item1 page-calculator">
        {item}
      </div>

      <section class="page-text" aria-label="Om kalkulatoren">
        <div class="page-text-body">
{chr(10).join(text_parts)}
        </div>
      </section>

      <section class="related-calculators" aria-labelledby="relatedHeading">
        <h2 id="relatedHeading">Flere kalkulatorer for {esc(hub_label.lower())}</h2>
        <ul>
{related_html}
        </ul>
        <p class="all-calculators-link"><a href="/">Til prosentkalkulatoren på forsiden</a></p>
      </section>
    </main>

{ad}

{footer}

    <button class="to-top" onclick="scrollToTop()">Til toppen</button>

    <script src="/assets/app.js"></script>
  </body>
</html>
"""
    return head + body


def build_section_page(source: str, page: dict, pages: list[dict], links: list[dict]) -> str:
    """Side med flere kort, for eksempel «Lær om prosent»."""
    hub = next((l["hub"] for l in links if l["id"] == page["ids"][0]), "oppgaver")
    hub_label = HUB_LABELS.get(hub, "Lær om prosent")
    url = page_url(page)
    title = f"{page['title']} | {SITE_NAME}"

    head = slice_between(source, "<!DOCTYPE html>", "  <body")
    structured = [
        {
            "@context": "https://schema.org",
            "@type": "LearningResource",
            "name": page["h1"],
            "url": url,
            "description": page["description"],
            "inLanguage": "nb-NO",
            "learningResourceType": ["forklaring", "interaktiv øving"],
            "educationalLevel": "Grunnskole og videregående",
            "teaches": "Prosentregning",
            "isAccessibleForFree": True,
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Prosentkalkulator", "item": f"{SITE_URL}/"},
                {"@type": "ListItem", "position": 2, "name": page["h1"], "item": url},
            ],
        },
    ]
    head = replace_between(head, SEO_START, SEO_END, head_block(title, page["description"], url, structured))

    header = slice_between(source, '    <div class="search-replace">', '    <section class="quick-calc"')
    header = header.replace('<a href="#top" class="corner-logo" aria-label="Til toppen">', '<a href="/" class="corner-logo" aria-label="Til forsiden">')
    header = re.sub(r'<a href="#([^"]+)"', lambda m: f'<a href="{href_for(m.group(1), pages) or "/#" + m.group(1)}"', header)

    items = "\n\n      ".join(extract_calculator_item(source, cid) for cid in page["ids"])
    intro = "\n".join(f"        <p>{esc(p)}</p>" for p in page.get("intro", []))

    calculators = [l for l in links if l["hub"] == "prosent" and l["id"] in single_pages(pages)][:8]
    related_html = "\n".join(
        f'            <li><a href="{href_for(l["id"], pages)}">{esc(single_pages(pages)[l["id"]]["h1"])}</a></li>'
        for l in calculators
    )

    ad = slice_between(source, '    <div class="bottom-ad-slot">', "    </script>", include_end=True)
    footer = slice_between(source, '    <footer class="site-footer">', "</footer>", include_end=True)

    body = f"""  <body id="top" data-page-calculator="{esc(page['ids'][0])}">
    <canvas id="lamp-anim" class="lamp-anim" aria-hidden="true"></canvas>
{header}
    <nav class="breadcrumbs" aria-label="Brødsmuler">
      <a href="/">Prosentkalkulator</a> <span aria-hidden="true">›</span> <span aria-current="page">{esc(hub_label)}</span>
    </nav>

    <main class="container page-main section-page">
      <header class="page-intro">
        <h1 class="page-title">{esc(page['h1'])}</h1>
{intro}
      </header>

      <div class="item1 page-calculator section-items">
      {items}
      </div>

      <section class="related-calculators" aria-labelledby="relatedHeading">
        <h2 id="relatedHeading">Bruk det du har lært</h2>
        <ul>
{related_html}
        </ul>
        <p class="all-calculators-link"><a href="/">Til prosentkalkulatoren på forsiden</a></p>
      </section>
    </main>

{ad}

{footer}

    <button class="to-top" onclick="scrollToTop()">Til toppen</button>

    <script src="/assets/app.js"></script>
  </body>
</html>
"""
    return head + body


def build_sitemap(pages: list[dict]) -> str:
    today = _dt.date.today().isoformat()
    urls = [(f"{SITE_URL}/", "1.0")]
    urls += [(page_url(p), "0.8") for p in pages]
    urls += [
        (f"{SITE_URL}/about.html", "0.3"),
        (f"{SITE_URL}/contact.html", "0.3"),
        (f"{SITE_URL}/privacy-policy.html", "0.2"),
    ]
    entries = "\n".join(
        f"  <url>\n    <loc>{esc(u)}</loc>\n    <lastmod>{today}</lastmod>\n    <priority>{prio}</priority>\n  </url>"
        for u, prio in urls
    )
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{entries}\n</urlset>\n"
    )


def main() -> None:
    index_path = ROOT / "index.html"
    source = index_path.read_text(encoding="utf-8")
    pages = json.loads((ROOT / "tools" / "pages.json").read_text(encoding="utf-8"))
    links = menu_links(source)

    slugs = [p["slug"] for p in pages]
    if len(slugs) != len(set(slugs)):
        raise SystemExit("Duplikate slugs i tools/pages.json")

    source = build_home(source, pages, links)
    index_path.write_text(source, encoding="utf-8")

    for page in pages:
        out = ROOT / page["slug"] / "index.html"
        out.parent.mkdir(exist_ok=True)
        builder = build_section_page if "ids" in page else build_page
        out.write_text(builder(source, page, pages, links), encoding="utf-8")

    (ROOT / "sitemap.xml").write_text(build_sitemap(pages), encoding="utf-8")
    print(f"Bygget forside, {len(pages)} kalkulatorsider og sitemap.xml")


if __name__ == "__main__":
    main()
