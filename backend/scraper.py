import sys
import json
from playwright.sync_api import sync_playwright


def cauta_dosare_live(nume_firma):
    with sync_playwright() as p:
        # headless=True pentru a rula fără fereastră de browser
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print(f"🔄 Se accesează portalul instanțelor pentru: {nume_firma}...", file=sys.stderr)
        page.goto("https://portal.just.ro/SitePages/dosare.aspx", wait_until="networkidle")

        # 1. Selector stabil prin XPath pentru câmpul „Nume parte"
        input_selector = "xpath=//b[contains(text(), 'Nume parte')]/following-sibling::input"
        page.wait_for_selector(input_selector, timeout=10000)
        page.fill(input_selector, nume_firma)
        print("✍️ Am completat numele firmei folosind selectorul structural.", file=sys.stderr)

        # 2. Selector stabil prin text pentru butonul „Aplicare filtre"
        btn_selector = "text=Aplicare filtre"
        page.click(btn_selector)
        print("🖱️ Am apăsat pe 'Aplicare filtre'. Se încarcă rezultatele...", file=sys.stderr)

        # Așteptăm ca rețeaua să se liniștească după postback-ul SharePoint
        page.wait_for_timeout(3000)

        # 3. Extragerea rândurilor din tabelul generat de SharePoint
        # Selectăm doar rândurile care conțin celule cu clasa 'ms-vb' (specifică portalului)
        rows = page.query_selector_all("tr:has(td.ms-vb)")
        rezultate = []

        print(f"📊 Am găsit {len(rows)} rânduri în tabel. Se începe parsarea...", file=sys.stderr)

        for row in rows:
            cells = row.query_selector_all("td")
            if len(cells) >= 5:
                rezultate.append({
                    "instanta": cells[0].inner_text().strip(),
                    "numar_dosar": cells[1].inner_text().strip(),
                    "data_dosar": cells[2].inner_text().strip(),
                    "obiect": cells[3].inner_text().strip(),
                    "materie_juridica": cells[4].inner_text().strip(),
                    "stadiu": cells[5].inner_text().strip() if len(cells) > 5 else "N/A"
                })

        browser.close()
        return rezultate


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Lipsește numele firmei. Utilizare: python3 scraper.py \"Nume Firma\""}))
        sys.exit(1)

    nume = sys.argv[1]
    rezultate = cauta_dosare_live(nume)
    print("REZULTATE EXTRASE LIVE (JSON):")
    print(json.dumps(rezultate, ensure_ascii=False, indent=2))
