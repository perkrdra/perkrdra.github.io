# prosentregning.no

Statisk nettsted med prosentkalkulatorer, publisert med GitHub Pages.

## Struktur

- `index.html` – forsiden med alle kalkulatorene. **Kilden** for all kalkulator-HTML.
- `assets/style.css` og `assets/app.js` – felles stil og JavaScript for alle sider.
- `<slug>/index.html` – egne sider for hver kalkulator (f.eks. `/mva-kalkulator/`). **Genereres** – ikke rediger direkte.
- `tools/pages.json` – tittel, beskrivelse, ingress og formel for hver kalkulatorside.
- `tools/build.py` – bygger kalkulatorsidene, SEO-blokken i `<head>`, lenkeoversikten på forsiden og `sitemap.xml`.

## Etter endringer

Når du har endret en kalkulator i `index.html` eller tekstene i `tools/pages.json`:

```sh
python3 tools/build.py
```

Ny kalkulator: legg den inn i `index.html` (som de andre, med en lenke i menyen `#allCalculatorLinks`),
gi kalkulator-diven `data-calculate="navnPåUtregningsfunksjonen"` (da regnes den ut automatisk mens man skriver – det trengs ingen «Regn ut»-knapp),
og legg til en oppføring i `tools/pages.json` med `id` (kalkulatorens id), `slug`, `title`, `h1`,
`description`, `intro` og eventuelt `formula`. Kjør så byggeskriptet.
