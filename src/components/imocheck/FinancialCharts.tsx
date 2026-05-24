import { useState } from "react";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
  PieChart,
  Pie,
} from "recharts";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClientOnly } from "@tanstack/react-router";
import type { MergedYear } from "@/lib/imocheck-api";

const ACCENT = "#1D9E75";
const RED = "#E5484D";
const BLUE = "#5B8DEF";
const AMBER = "#E8B339";
const PURPLE = "#8B5CF6";

type Currency = "RON" | "EUR";

const tooltipStyle = {
  backgroundColor: "hsl(220 15% 14%)",
  border: "1px solid hsl(220 10% 25%)",
  borderRadius: 8,
  color: "white",
  fontSize: 12,
};

function fmtK(v: number) {
  if (Math.abs(v) >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (Math.abs(v) >= 1_000) return `${(v / 1_000).toFixed(0)}k`;
  return String(Math.round(v));
}

function conv(n: number, cur: Currency, eur: number) {
  return cur === "EUR" && eur ? n / eur : n;
}

function SourceBadge({ src }: { src: "ANAF" | "openapi.ro" | "ANAF + openapi.ro" }) {
  return (
    <Badge
      variant="secondary"
      className="text-[10px] font-normal bg-secondary/60 text-muted-foreground"
    >
      Sursă: {src}
    </Badge>
  );
}

function ChartCard({
  title,
  sub,
  source,
  children,
  delay = 0,
}: {
  title: string;
  sub?: string;
  source: "ANAF" | "openapi.ro" | "ANAF + openapi.ro";
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <Card className="p-5 bg-card border-border">
        <div className="mb-4 flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-foreground">{title}</h3>
            {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
          </div>
          <SourceBadge src={source} />
        </div>
        <div className="h-64">
          <ClientOnly fallback={<div className="h-full w-full" />}>{children}</ClientOnly>
        </div>
      </Card>
    </motion.div>
  );
}

export function FinancialCharts({
  data,
  currency: extCurrency,
  onCurrencyChange,
}: {
  data: MergedYear[];
  currency?: Currency;
  onCurrencyChange?: (c: Currency) => void;
}) {
  const [internalCur, setInternalCur] = useState<Currency>("RON");
  const currency = extCurrency ?? internalCur;
  const setCurrency = (c: Currency) => {
    setInternalCur(c);
    onCurrencyChange?.(c);
  };

  const latest = data[data.length - 1];
  const eurLatest = latest?.curs_eur ?? 1;

  const rows = data.map((y) => ({
    year: y.year,
    cifra: conv(y.cifra_afaceri, currency, y.curs_eur),
    profit: conv(y.profit_net, currency, y.curs_eur),
    pierdere: conv(y.pierdere_net, currency, y.curs_eur),
    datorii: conv(y.datorii_total, currency, y.curs_eur),
    capitaluri: conv(y.capitaluri_total, currency, y.curs_eur),
    cash: conv(y.cash, currency, y.curs_eur),
    salariati: y.numar_salariati,
    provisional: y.provisional,
  }));

  // Waterfall data for latest year
  const venituri = conv(latest?.venituri_totale || latest?.cifra_afaceri || 0, currency, eurLatest);
  const cheltuieli = conv(latest?.cheltuieli_totale || 0, currency, eurLatest);
  const profitBrut = conv(latest?.profit_brut || venituri - cheltuieli, currency, eurLatest);
  const profitNet = conv(latest?.profit_net || 0, currency, eurLatest);
  const taxe = Math.max(0, profitBrut - profitNet);

  // Build cumulative waterfall using [base, value] bars
  let cum = 0;
  const wfRaw = [
    { name: "Venituri", value: venituri, type: "pos" as const },
    { name: "Cheltuieli", value: -cheltuieli, type: "neg" as const },
    { name: "Profit brut", value: profitBrut, type: "total" as const, isTotal: true },
    { name: "Taxe", value: -taxe, type: "neg" as const },
    { name: "Profit net", value: profitNet, type: "total" as const, isTotal: true },
  ];
  const waterfall = wfRaw.map((s) => {
    if (s.isTotal) {
      cum = s.value;
      return { name: s.name, base: 0, value: s.value, fill: s.value >= 0 ? ACCENT : RED };
    }
    const start = cum;
    cum += s.value;
    return {
      name: s.name,
      base: Math.min(start, cum),
      value: Math.abs(s.value),
      fill: s.value >= 0 ? ACCENT : RED,
    };
  });

  // Gauge: rata datorii
  const rata = Math.min(100, Math.max(0, latest?.rata_datorii ?? 0));
  const gaugeColor = rata > 60 ? RED : rata > 40 ? AMBER : ACCENT;
  const gaugeData = [
    { name: "x", value: rata, fill: gaugeColor },
    { name: "rest", value: 100 - rata, fill: "hsl(220 10% 22%)" },
  ];

  const provisionalCount = data.filter((d) => d.provisional).length;

  return (
    <div className="space-y-4">
      {/* Toggle */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">Analiză detaliată</h2>
          {provisionalCount > 0 && (
            <Badge variant="secondary" className="bg-amber-500/15 text-amber-500 border border-amber-500/30">
              {provisionalCount} an{provisionalCount > 1 ? "i" : ""} cu date provizorii
            </Badge>
          )}
        </div>
        <div className="inline-flex rounded-md border border-border bg-card p-0.5">
          {(["RON", "EUR"] as Currency[]).map((c) => (
            <Button
              key={c}
              size="sm"
              variant={currency === c ? "default" : "ghost"}
              className="h-7 px-3 text-xs"
              onClick={() => setCurrency(c)}
            >
              {c}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Cifra de afaceri" sub={`Evoluție anuală (${currency})`} source="ANAF + openapi.ro">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rows}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 10% 22%)" />
              <XAxis dataKey="year" stroke="hsl(220 5% 60%)" fontSize={12} />
              <YAxis stroke="hsl(220 5% 60%)" fontSize={12} tickFormatter={fmtK} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => `${fmtK(v)} ${currency}`} />
              <Line type="monotone" dataKey="cifra" stroke={ACCENT} strokeWidth={2.5} dot={{ fill: ACCENT, r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Profit vs Pierdere" sub="Rezultat net anual" source="ANAF + openapi.ro" delay={0.05}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 10% 22%)" />
              <XAxis dataKey="year" stroke="hsl(220 5% 60%)" fontSize={12} />
              <YAxis stroke="hsl(220 5% 60%)" fontSize={12} tickFormatter={fmtK} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => `${fmtK(v)} ${currency}`} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="profit" fill={ACCENT} name="Profit" radius={[4, 4, 0, 0]} />
              <Bar dataKey="pierdere" fill={RED} name="Pierdere" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Cifră afaceri vs Salariați" sub="Productivitate per angajat" source="ANAF + openapi.ro" delay={0.1}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={rows}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 10% 22%)" />
              <XAxis dataKey="year" stroke="hsl(220 5% 60%)" fontSize={12} />
              <YAxis yAxisId="left" stroke="hsl(220 5% 60%)" fontSize={12} tickFormatter={fmtK} />
              <YAxis yAxisId="right" orientation="right" stroke={BLUE} fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar yAxisId="left" dataKey="cifra" fill={ACCENT} name={`Cifră (${currency})`} radius={[4, 4, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="salariati" stroke={BLUE} strokeWidth={2.5} dot={{ fill: BLUE, r: 4 }} name="Salariați" />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Cash vs Datorii" sub="Lichiditate vs îndatorare" source="ANAF" delay={0.15}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={rows}>
              <defs>
                <linearGradient id="gCash" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={ACCENT} stopOpacity={0.7} />
                  <stop offset="100%" stopColor={ACCENT} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gDebt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={RED} stopOpacity={0.7} />
                  <stop offset="100%" stopColor={RED} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 10% 22%)" />
              <XAxis dataKey="year" stroke="hsl(220 5% 60%)" fontSize={12} />
              <YAxis stroke="hsl(220 5% 60%)" fontSize={12} tickFormatter={fmtK} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => `${fmtK(v)} ${currency}`} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" stackId="1" dataKey="cash" stroke={ACCENT} fill="url(#gCash)" name="Cash" />
              <Area type="monotone" stackId="1" dataKey="datorii" stroke={RED} fill="url(#gDebt)" name="Datorii" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title={`Waterfall · ${latest?.year ?? ""}`}
          sub="Venituri → Cheltuieli → Brut → Taxe → Net"
          source="ANAF"
          delay={0.2}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={waterfall}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 10% 22%)" />
              <XAxis dataKey="name" stroke="hsl(220 5% 60%)" fontSize={11} />
              <YAxis stroke="hsl(220 5% 60%)" fontSize={12} tickFormatter={fmtK} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(_v: number, _n, p) => {
                  const item = p?.payload as { value: number; base: number };
                  return [`${fmtK(item.value)} ${currency}`, "Valoare"];
                }}
              />
              <Bar dataKey="base" stackId="wf" fill="transparent" />
              <Bar dataKey="value" stackId="wf" radius={[4, 4, 0, 0]}>
                {waterfall.map((w, i) => (
                  <Cell key={i} fill={w.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Rata datorii"
          sub={`${rata.toFixed(1)}% din total capital`}
          source="ANAF + openapi.ro"
          delay={0.25}
        >
          <div className="relative h-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={gaugeData}
                  startAngle={180}
                  endAngle={0}
                  innerRadius="60%"
                  outerRadius="95%"
                  dataKey="value"
                  stroke="none"
                >
                  {gaugeData.map((g, i) => (
                    <Cell key={i} fill={g.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-x-0 bottom-6 text-center">
              <div className="text-3xl font-bold" style={{ color: gaugeColor }}>
                {rata.toFixed(0)}%
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                {rata > 60 ? "Risc ridicat" : rata > 40 ? "Risc mediu" : "Sănătos"}
              </div>
            </div>
          </div>
        </ChartCard>

        <ChartCard title="Datorii vs Capitaluri" sub="Structură financiară" source="openapi.ro" delay={0.3}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={rows}>
              <defs>
                <linearGradient id="gDat2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={AMBER} stopOpacity={0.6} />
                  <stop offset="100%" stopColor={AMBER} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gCap2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={PURPLE} stopOpacity={0.6} />
                  <stop offset="100%" stopColor={PURPLE} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 10% 22%)" />
              <XAxis dataKey="year" stroke="hsl(220 5% 60%)" fontSize={12} />
              <YAxis stroke="hsl(220 5% 60%)" fontSize={12} tickFormatter={fmtK} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => `${fmtK(v)} ${currency}`} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="datorii" stroke={AMBER} fill="url(#gDat2)" name="Datorii" />
              <Area type="monotone" dataKey="capitaluri" stroke={PURPLE} fill="url(#gCap2)" name="Capitaluri" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Salariați" sub="Evoluție personal" source="ANAF + openapi.ro" delay={0.35}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rows}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 10% 22%)" />
              <XAxis dataKey="year" stroke="hsl(220 5% 60%)" fontSize={12} />
              <YAxis stroke="hsl(220 5% 60%)" fontSize={12} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="salariati" stroke={BLUE} strokeWidth={2.5} dot={{ fill: BLUE, r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
