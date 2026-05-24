import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  Users,
  Wallet,
  Banknote,
  Building,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatMoney, type MergedYear } from "@/lib/imocheck-api";

type Currency = "RON" | "EUR";

function pct(cur: number, prev: number) {
  if (!prev) return null;
  return ((cur - prev) / Math.abs(prev)) * 100;
}

function conv(n: number, cur: Currency, eur: number) {
  return cur === "EUR" && eur ? n / eur : n;
}

export function KpiCards({
  data,
  currency = "RON",
}: {
  data: MergedYear[];
  currency?: Currency;
}) {
  if (!data.length) return null;
  const latest = data[data.length - 1];
  const prev = data.length > 1 ? data[data.length - 2] : null;
  const eur = latest.curs_eur;

  const cards = [
    {
      label: "Cifră de afaceri",
      icon: TrendingUp,
      value: formatMoney(conv(latest.cifra_afaceri, currency, eur), currency),
      delta: prev ? pct(latest.cifra_afaceri, prev.cifra_afaceri) : null,
      sub: null as string | null,
      invert: false,
    },
    {
      label: "Profit net",
      icon: latest.profit_net >= 0 ? TrendingUp : TrendingDown,
      value: formatMoney(conv(latest.profit_net, currency, eur), currency),
      delta: prev ? pct(latest.profit_net, prev.profit_net) : null,
      sub: `Marja ${latest.marja_profit.toFixed(1)}%`,
      invert: false,
    },
    {
      label: "Salariați",
      icon: Users,
      value: String(latest.numar_salariati || "—"),
      delta: prev ? pct(latest.numar_salariati, prev.numar_salariati) : null,
      sub: null,
      invert: false,
    },
    {
      label: "Datorii totale",
      icon: Wallet,
      value: formatMoney(conv(latest.datorii_total, currency, eur), currency),
      delta: prev ? pct(latest.datorii_total, prev.datorii_total) : null,
      sub: `Rata ${latest.rata_datorii.toFixed(1)}%`,
      invert: true,
    },
    {
      label: "Cash disponibil",
      icon: Banknote,
      value: formatMoney(conv(latest.cash, currency, eur), currency),
      delta: prev ? pct(latest.cash, prev.cash) : null,
      sub: null,
      invert: false,
    },
    {
      label: "Active imobilizate",
      icon: Building,
      value: formatMoney(conv(latest.active_imobilizate, currency, eur), currency),
      delta: prev ? pct(latest.active_imobilizate, prev.active_imobilizate) : null,
      sub: null,
      invert: false,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((c, i) => {
        const positive = c.delta != null && (c.invert ? c.delta < 0 : c.delta > 0);
        const Arrow = c.delta != null && c.delta >= 0 ? ArrowUpRight : ArrowDownRight;
        return (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.05 }}
          >
            <Card className="p-5 bg-card border-border h-full">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground">{c.label}</span>
                <c.icon className="h-4 w-4 text-primary" />
              </div>
              <div className="text-2xl font-semibold text-foreground tabular-nums">{c.value}</div>
              <div className="flex items-center justify-between mt-1">
                {c.delta != null ? (
                  <span
                    className={`text-xs flex items-center gap-0.5 ${
                      positive ? "text-primary" : "text-destructive"
                    }`}
                  >
                    <Arrow className="h-3 w-3" />
                    {c.delta > 0 ? "+" : ""}
                    {c.delta.toFixed(1)}%
                  </span>
                ) : (
                  <span />
                )}
                {c.sub && <span className="text-[11px] text-muted-foreground">{c.sub}</span>}
              </div>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
