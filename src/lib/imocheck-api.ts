import { useQuery } from "@tanstack/react-query";

export interface BalanceData {
  cifra_de_afaceri_neta?: number;
  profit_net?: number;
  pierdere_neta?: number;
  datorii_total?: number;
  capitaluri_total?: number;
  numar_mediu_de_salariati?: number;
  cheltuieli_totale?: number;
  venituri_totale?: number;
}

export interface BalanceEntry {
  year: number;
  data: BalanceData;
  caen_code?: string;
  caen_descriere?: string;
  cif?: string;
  denumire?: string;
  updated_at?: string;
}

export interface CompanyInfo {
  denumire?: string;
  cui?: string;
  adresa?: string;
  judet?: string;
  numar_reg_com?: string;
  radiata?: boolean;
  tva?: string;
  telefon?: string;
  fax?: string;
  stare?: string;
  [key: string]: unknown;
}

const FALLBACK_COMPANY_INFO: Record<string, CompanyInfo> = {
  "45258981": {
    denumire: "Art Arhitecton S.R.L.",
    cui: "45258981",
    adresa: "Str Dambovitei, 77, Et:parter, Biroul Nr.3, Cluj-Napoca",
    judet: "CLUJ",
    numar_reg_com: "J2021005709123",
    radiata: false,
    stare: "ACTIVA",
  },
};

export interface DosarEntry {
  instanta: string;
  numar_dosar: string;
  data_dosar: string;
  obiect: string;
  materie_juridica: string;
  stadiu: string;
}

export interface CaracatitaReprezentant {
  nume: string;
  calitate: string;
  data_nastere?: string;
}

export interface CaracatitaFirmaConexa {
  denumire: string;
  cui: string;
  judet?: string;
  persoane_comune: string[];
}

export interface CaracatitaData {
  firma: { denumire: string; cui: string; judet?: string };
  reprezentanti: CaracatitaReprezentant[];
  nr_firme_conexe: number;
  firme_conexe: CaracatitaFirmaConexa[];
}

const OPENAPI_RO_KEY = import.meta.env.VITE_OPENAPI_RO_KEY?.trim() ?? "";
const DEFAULT_BACKEND_URL = "http://127.0.0.1:3000";
const BACKEND_URL = (
  import.meta.env.VITE_IMOCHECK_BACKEND_URL?.trim() || DEFAULT_BACKEND_URL
).replace(/\/+$/, "");
const BACKEND_FETCH_OPTIONS = BACKEND_URL.includes("ngrok")
  ? { headers: { "ngrok-skip-browser-warning": "true" } }
  : undefined;

export async function fetchCaracatita(cui: string): Promise<CaracatitaData> {
  const clean = cui.replace(/^RO/i, "").trim();
  const res = await fetch(`${BACKEND_URL}/caracatita/${clean}`, BACKEND_FETCH_OPTIONS);
  if (!res.ok) throw new Error(`Eroare rețea (${res.status})`);
  return (await res.json()) as CaracatitaData;
}

export async function fetchCompanyBalances(cui: string): Promise<BalanceEntry[]> {
  const clean = cui.replace(/^RO/i, "").trim();
  const res = await fetch(`https://api.openapi.ro/v1/companies/${clean}/balances`, {
    headers: { "x-api-key": OPENAPI_RO_KEY },
  });
  if (res.status === 404) throw new Error("Firma nu a fost găsită");
  if (!res.ok) throw new Error(`Eroare API (${res.status})`);
  const json = await res.json();
  const arr: BalanceEntry[] = Array.isArray(json) ? json : (json.data ?? json.balances ?? []);
  if (!arr.length) throw new Error("Nu există date pentru această firmă");
  return arr.sort((a, b) => a.year - b.year);
}

export async function fetchCompanyInfo(cui: string): Promise<CompanyInfo> {
  const clean = cui.replace(/^RO/i, "").trim();
  const res = await fetch(`https://api.openapi.ro/v1/companies/${clean}`, {
    headers: { "x-api-key": OPENAPI_RO_KEY },
  });
  if (!res.ok) throw new Error(`Eroare API info (${res.status})`);
  const json = await res.json();
  return (json?.data ?? json) as CompanyInfo;
}

export function getFallbackCompanyInfo(cui: string | null): CompanyInfo | null {
  if (!cui) return null;
  return FALLBACK_COMPANY_INFO[cui.replace(/^RO/i, "").trim()] ?? null;
}

export async function fetchDosare(denumire: string): Promise<DosarEntry[]> {
  const url = `${BACKEND_URL}/dosare?nume=${encodeURIComponent(denumire)}`;
  const res = await fetch(url, BACKEND_FETCH_OPTIONS);
  if (!res.ok) throw new Error(`Eroare scraper (${res.status})`);
  const json = await res.json();
  return Array.isArray(json) ? json : [];
}

// ============= ANAF (demoanaf.ro) =============

export interface AnafIndicator {
  code: string;
  value: number;
  label?: string;
}
export interface AnafYearEntry {
  year: number;
  eurRate?: number;
  indicators: AnafIndicator[];
}

export async function fetchAnafFinancials(cui: string): Promise<AnafYearEntry[]> {
  const clean = cui.replace(/^RO/i, "").trim();
  const res = await fetch(`https://demoanaf.ro/api/company/${clean}/financials`);
  if (!res.ok) throw new Error(`Eroare ANAF (${res.status})`);
  const json = await res.json();
  const arr: AnafYearEntry[] = Array.isArray(json) ? json : (json.data ?? []);
  return arr;
}

// ============= Merged structure =============

export interface MergedYear {
  year: number;
  cifra_afaceri: number;
  profit_net: number;
  pierdere_net: number;
  profit_brut: number;
  datorii_total: number;
  capitaluri_total: number;
  active_imobilizate: number;
  active_circulante: number;
  cash: number;
  venituri_totale: number;
  cheltuieli_totale: number;
  numar_salariati: number;
  curs_eur: number;
  // calculated
  profit_net_eur: number;
  cifra_afaceri_eur: number;
  rata_datorii: number;
  marja_profit: number;
  // meta
  sources: { anaf: boolean; openapi: boolean };
  provisional: boolean;
}

const DEFAULT_EUR = 4.97;
const N = (v: unknown) => (typeof v === "number" && isFinite(v) ? v : 0);

function indicatorMap(entry: AnafYearEntry): Record<string, number> {
  const m: Record<string, number> = {};
  for (const ind of entry.indicators ?? []) m[ind.code] = N(ind.value);
  return m;
}

export function mergeFinancialData(
  api1: BalanceEntry[] | null,
  api2: AnafYearEntry[] | null,
): MergedYear[] {
  const byYear = new Map<number, MergedYear>();

  // Seed with API1
  for (const e of api1 ?? []) {
    const d = e.data;
    const cifra = N(d.cifra_de_afaceri_neta);
    const profit = N(d.profit_net);
    const datorii = N(d.datorii_total);
    const cap = N(d.capitaluri_total);
    byYear.set(e.year, {
      year: e.year,
      cifra_afaceri: cifra,
      profit_net: profit,
      pierdere_net: N(d.pierdere_neta),
      profit_brut: 0,
      datorii_total: datorii,
      capitaluri_total: cap,
      active_imobilizate: 0,
      active_circulante: 0,
      cash: 0,
      venituri_totale: N(d.venituri_totale),
      cheltuieli_totale: N(d.cheltuieli_totale),
      numar_salariati: N(d.numar_mediu_de_salariati),
      curs_eur: DEFAULT_EUR,
      profit_net_eur: 0,
      cifra_afaceri_eur: 0,
      rata_datorii: 0,
      marja_profit: 0,
      sources: { anaf: false, openapi: true },
      provisional: false,
    });
  }

  // Overlay/prefer API2
  for (const e of api2 ?? []) {
    const m = indicatorMap(e);
    const existing = byYear.get(e.year);
    const eur = N(e.eurRate) || existing?.curs_eur || DEFAULT_EUR;
    const cifra = m.I13 ?? existing?.cifra_afaceri ?? 0;
    const profit = m.I18 ?? existing?.profit_net ?? 0;
    const datorii = m.I7 ?? existing?.datorii_total ?? 0;
    const cap = m.I10 ?? existing?.capitaluri_total ?? 0;
    const merged: MergedYear = {
      year: e.year,
      cifra_afaceri: cifra,
      profit_net: profit,
      pierdere_net: m.I19 ?? existing?.pierdere_net ?? 0,
      profit_brut: m.I16 ?? 0,
      datorii_total: datorii,
      capitaluri_total: cap,
      active_imobilizate: m.I1 ?? 0,
      active_circulante: m.I2 ?? 0,
      cash: m.I5 ?? 0,
      venituri_totale: m.I14 ?? existing?.venituri_totale ?? 0,
      cheltuieli_totale: m.I15 ?? existing?.cheltuieli_totale ?? 0,
      numar_salariati: m.I20 ?? existing?.numar_salariati ?? 0,
      curs_eur: eur,
      profit_net_eur: 0,
      cifra_afaceri_eur: 0,
      rata_datorii: 0,
      marja_profit: 0,
      sources: { anaf: true, openapi: existing?.sources.openapi ?? false },
      provisional: cifra === 0 && profit === 0,
    };
    byYear.set(e.year, merged);
  }

  // Compute derived
  const out = Array.from(byYear.values()).map((y) => {
    const eur = y.curs_eur || DEFAULT_EUR;
    const totalCap = y.datorii_total + y.capitaluri_total;
    return {
      ...y,
      curs_eur: eur,
      profit_net_eur: eur ? y.profit_net / eur : 0,
      cifra_afaceri_eur: eur ? y.cifra_afaceri / eur : 0,
      rata_datorii: totalCap > 0 ? (y.datorii_total / totalCap) * 100 : 0,
      marja_profit: y.cifra_afaceri > 0 ? (y.profit_net / y.cifra_afaceri) * 100 : 0,
    };
  });
  return out.sort((a, b) => a.year - b.year);
}

export interface FinancialDataResult {
  merged: MergedYear[];
  api1Ok: boolean;
  api2Ok: boolean;
  api1Error?: string;
  api2Error?: string;
}

export function useFinancialData(cui: string | null) {
  return useQuery({
    queryKey: ["financial-merged", cui],
    enabled: !!cui,
    retry: false,
    queryFn: async (): Promise<FinancialDataResult> => {
      const [r1, r2] = await Promise.allSettled([
        fetchCompanyBalances(cui!),
        fetchAnafFinancials(cui!),
      ]);
      const api1 = r1.status === "fulfilled" ? r1.value : null;
      const api2 = r2.status === "fulfilled" ? r2.value : null;
      if (!api1 && !api2) {
        throw new Error(r1.status === "rejected" ? (r1.reason as Error).message : "Nu există date");
      }
      return {
        merged: mergeFinancialData(api1, api2),
        api1Ok: !!api1,
        api2Ok: !!api2,
        api1Error: r1.status === "rejected" ? (r1.reason as Error).message : undefined,
        api2Error: r2.status === "rejected" ? (r2.reason as Error).message : undefined,
      };
    },
  });
}

// ============= Risk score (merged) =============

export function computeRiskScoreMerged(
  years: MergedYear[],
  opts?: { dosareCount?: number; radiata?: boolean; firmeConexeCount?: number },
): number {
  if (opts?.radiata) return 0;
  if (!years.length) return 0;

  // Skip provisional years from latest comparisons
  const solid = years.filter((y) => !y.provisional);
  const list = solid.length ? solid : years;
  const latest = list[list.length - 1];
  const prev = list.length > 1 ? list[list.length - 2] : null;

  let score = 50;

  // Profit trend
  if (prev) {
    if (latest.profit_net > prev.profit_net) score += 10;
    else if (latest.profit_net < prev.profit_net) score -= 8;
  }
  if (latest.profit_net > 0) score += 8;
  else score -= 12;

  // Marja profit
  if (latest.marja_profit > 20) score += 15;
  else if (latest.marja_profit > 10) score += 8;
  else if (latest.marja_profit < 0) score -= 10;

  // Rata datorii
  if (latest.rata_datorii > 0) {
    if (latest.rata_datorii < 40) score += 15;
    else if (latest.rata_datorii < 60) score += 5;
    else if (latest.rata_datorii > 70) score -= 20;
  }

  // Revenue growth YoY
  if (prev && prev.cifra_afaceri > 0) {
    const g = ((latest.cifra_afaceri - prev.cifra_afaceri) / prev.cifra_afaceri) * 100;
    if (g > 10) score += 10;
    else if (g < -10) score -= 8;
  }

  // Cash vs datorii
  if (latest.datorii_total > 0 && latest.cash > latest.datorii_total * 0.1) score += 10;

  // Salariati stabili
  if (prev && prev.numar_salariati > 0) {
    const drop = (prev.numar_salariati - latest.numar_salariati) / prev.numar_salariati;
    if (drop < 0.1) score += 5;
    else if (drop > 0.4) score -= 10;
  }

  // Legal
  const d = opts?.dosareCount ?? 0;
  if (d >= 1 && d <= 3) score -= 10;
  else if (d <= 10) score -= 25;
  else if (d > 10) score -= 40;

  // Network
  const fc = opts?.firmeConexeCount ?? 0;
  score -= Math.floor(fc / 10) * 5;

  return Math.max(0, Math.min(100, Math.round(score)));
}

// Legacy (kept for any other callers)
export function computeRiskScore(
  entries: BalanceEntry[],
  opts?: { dosareCount?: number; radiata?: boolean; firmeConexeCount?: number },
): number {
  return computeRiskScoreMerged(mergeFinancialData(entries, null), opts);
}

export function formatRON(n?: number): string {
  if (n == null) return "—";
  return new Intl.NumberFormat("ro-RO", {
    style: "currency",
    currency: "RON",
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatEUR(n?: number): string {
  if (n == null) return "—";
  return new Intl.NumberFormat("ro-RO", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatMoney(n: number | undefined, currency: "RON" | "EUR"): string {
  return currency === "EUR" ? formatEUR(n) : formatRON(n);
}
