import sys
import json
import os
from pathlib import Path
import pandas as pd

# ── Paths ────────────────────────────────────────────────────────────────────
DATA_DIR = Path(__file__).parent / "data"
DATA_DIR.mkdir(exist_ok=True)

URL_FIRME   = 'https://data.gov.ro/dataset/6ea515d8-6d38-4a57-acfd-62aa13b4a1a5/resource/07f56a43-461d-40da-898c-b29d7ebfee32/download/od_firme.csv'
URL_REP_IF  = 'https://data.gov.ro/dataset/6ea515d8-6d38-4a57-acfd-62aa13b4a1a5/resource/f1029f21-2809-4028-a1cc-7e008568c23f/download/od_reprezentanti_if.csv'
URL_REP_LEG = 'https://data.gov.ro/dataset/6ea515d8-6d38-4a57-acfd-62aa13b4a1a5/resource/397c0475-3e30-4356-b0bb-5492ca559304/download/od_reprezentanti_legali.csv'


# ── Cache: citește din parquet daca exista, altfel din CSV local, altfel URL ──
def load_or_cache(nume, url, sep='^'):
    parquet = DATA_DIR / f"{nume}.parquet"
    csv_local = DATA_DIR / f"{nume}.csv"

    if parquet.exists():
        print(f"  📂 Cache parquet: {parquet.name}", file=sys.stderr)
        return pd.read_parquet(parquet)

    if csv_local.exists():
        print(f"  📂 Citesc CSV local: {csv_local.name}", file=sys.stderr)
        df = pd.read_csv(csv_local, sep=sep, low_memory=False, encoding='utf-8-sig')
        # Salvează parquet pentru data viitoare (mult mai rapid)
        df.to_parquet(parquet, index=False)
        print(f"  ✅ Parquet salvat: {parquet.name} ({len(df):,} rânduri)", file=sys.stderr)
        return df

    print(f"  🌐 Descarcă de pe URL: {nume} (durează ~2 min)...", file=sys.stderr)
    df = pd.read_csv(url, sep=sep, low_memory=False)
    df.to_parquet(parquet, index=False)
    print(f"  ✅ Salvat în cache: {parquet.name} ({len(df):,} rânduri)", file=sys.stderr)
    return df


# ── Încarcă și normalizează datele ───────────────────────────────────────────
def load_data():
    print("Se încarcă datele ONRC...", file=sys.stderr)

    df_firme = load_or_cache("od_firme",               URL_FIRME)
    df_if    = load_or_cache("od_reprezentanti_if",    URL_REP_IF)
    df_leg   = load_or_cache("od_reprezentanti_legali", URL_REP_LEG)

    print(f"  Firme: {len(df_firme):,}", file=sys.stderr)

    for df in [df_firme, df_if, df_leg]:
        df['COD_INMATRICULARE'] = df['COD_INMATRICULARE'].astype(str).str.strip()

    # Normalizează coloana de nume (IF = NUME, legali = PERSOANA_IMPUTERNICITA)
    df_if = df_if.rename(columns={'NUME': 'PERSOANA'})
    df_leg = df_leg.rename(columns={'PERSOANA_IMPUTERNICITA': 'PERSOANA'})

    df_if['PERSOANA'] = df_if['PERSOANA'].astype(str).str.strip()
    df_leg['PERSOANA'] = df_leg['PERSOANA'].astype(str).str.strip()

    # Adaugă sursa
    df_if['SURSA'] = 'IF'
    df_leg['SURSA'] = 'LEGAL'

    # Unește toți reprezentanții
    df_rep = pd.concat([
        df_if[['COD_INMATRICULARE', 'PERSOANA', 'CALITATE', 'DATA_NASTERE', 'SURSA']],
        df_leg[['COD_INMATRICULARE', 'PERSOANA', 'CALITATE', 'DATA_NASTERE', 'SURSA']]
    ], ignore_index=True)

    # ID unic persoană = NUME + DATA_NASTERE (evită omonimele)
    df_rep['PERSOANA_ID'] = (
        df_rep['PERSOANA'].str.upper().str.strip() + '_' +
        df_rep['DATA_NASTERE'].fillna('').astype(str).str.strip()
    )

    print(f"  Reprezentanți: {len(df_rep):,}", file=sys.stderr)
    print("Gata!", file=sys.stderr)

    return df_firme, df_rep


# ── Funcția principală — returnează dict JSON pentru frontend ────────────────
def caracatita(cui_input, max_firme_conexe=50):
    df_firme, df_rep = load_data()

    cui_input = str(cui_input).strip()

    # CUI-ul în CSV e stocat ca float (ex: 22767862.0), deci trebuie să
    # comparăm cu ambele formate: "22767862" și "22767862.0"
    cui_float = cui_input + ".0" if "." not in cui_input else cui_input
    cui_clean = cui_input.replace(".0", "") if cui_input.endswith(".0") else cui_input

    firma_row = df_firme[
        (df_firme['CUI'].astype(str).str.strip() == cui_input) |
        (df_firme['CUI'].astype(str).str.strip() == cui_float) |
        (df_firme['CUI'].astype(str).str.strip() == cui_clean) |
        (df_firme['COD_INMATRICULARE'] == cui_input)
    ]

    if firma_row.empty:
        return {"error": f"Firma cu CUI {cui_input} nu a fost găsită în datele ONRC."}

    firma = firma_row.iloc[0]
    cod   = firma['COD_INMATRICULARE']
    den   = str(firma['DENUMIRE'])
    jud   = str(firma.get('ADR_JUDET', ''))
    fj    = str(firma.get('FORMA_JURIDICA', ''))
    cui   = str(firma.get('CUI', '')).replace('.0', '')

    print(f"Firmă găsită: {den} (CUI: {cui})", file=sys.stderr)

    # Reprezentanții firmei
    rep_firma = df_rep[df_rep['COD_INMATRICULARE'] == cod].copy()

    reprezentanti = []
    for _, r in rep_firma.iterrows():
        reprezentanti.append({
            "nume":         r['PERSOANA'],
            "calitate":     r['CALITATE'],
            "data_nastere": str(r.get('DATA_NASTERE', '')),
        })

    # Firme conexe prin aceleași persoane
    pid_set = set(rep_firma['PERSOANA_ID'].unique())
    conexiuni = df_rep[
        (df_rep['PERSOANA_ID'].isin(pid_set)) &
        (df_rep['COD_INMATRICULARE'] != cod)
    ]
    firme_conexe_cod = conexiuni['COD_INMATRICULARE'].unique()[:max_firme_conexe]

    firme_conexe = []
    for cod_f in firme_conexe_cod:
        f_info = df_firme[df_firme['COD_INMATRICULARE'] == cod_f]
        if f_info.empty:
            continue
        f = f_info.iloc[0]
        pers_comune = conexiuni[conexiuni['COD_INMATRICULARE'] == cod_f]['PERSOANA'].tolist()
        firme_conexe.append({
            "denumire":        str(f['DENUMIRE']),
            "cui":             str(f.get('CUI', '')).replace('.0', ''),
            "cod":             cod_f,
            "judet":           str(f.get('ADR_JUDET', '')),
            "forma_juridica":  str(f.get('FORMA_JURIDICA', '')),
            "persoane_comune": list(set(pers_comune))[:5],
        })

    print(f"  {len(reprezentanti)} reprezentanți, {len(firme_conexe)} firme conexe", file=sys.stderr)

    # Returnează JSON-ul pe care frontend-ul (CaracatitaGraph.tsx) îl așteaptă
    return {
        "firma": {
            "denumire": den,
            "cui":      cui,
            "cod":      cod,
            "judet":    jud,
            "forma_juridica": fj,
        },
        "reprezentanti":   reprezentanti,
        "nr_firme_conexe": len(conexiuni['COD_INMATRICULARE'].unique()),
        "firme_conexe":    firme_conexe,
    }


if __name__ == "__main__":
    cui = sys.argv[1] if len(sys.argv) > 1 else "22767862"
    result = caracatita(cui)
    # Doar JSON pe stdout — tot restul e pe stderr
    print(json.dumps(result, ensure_ascii=False, indent=2))