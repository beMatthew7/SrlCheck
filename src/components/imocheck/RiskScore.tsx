import { motion } from "framer-motion";
import { Shield } from "lucide-react";
import { Card } from "@/components/ui/card";
import { computeRiskScoreMerged, type MergedYear } from "@/lib/imocheck-api";

export function RiskScore({
  data,
  dosareCount,
  radiata,
  firmeConexeCount,
}: {
  data: MergedYear[];
  dosareCount?: number;
  radiata?: boolean;
  firmeConexeCount?: number;
}) {
  const score = computeRiskScoreMerged(data, { dosareCount, radiata, firmeConexeCount });
  const { color, label, ring } = bucket(score);
  const circumference = 2 * Math.PI * 52;
  const offset = circumference - (score / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay: 0.05 }}
    >
      <Card className="p-6 bg-card border-border h-full">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" /> Scor de risc
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Evaluare 0–100</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative h-32 w-32 shrink-0">
            <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" stroke="hsl(220 10% 25%)" strokeWidth="10" fill="none" />
              <motion.circle
                cx="60"
                cy="60"
                r="52"
                stroke={ring}
                strokeWidth="10"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center">
              <div className="text-center">
                <div className={`text-3xl font-bold ${color}`}>{score}</div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  / 100
                </div>
              </div>
            </div>
          </div>
          <div className="flex-1">
            <div className={`text-lg font-semibold ${color}`}>{label}</div>
            <p className="text-sm text-muted-foreground mt-1">
              Calculat din marja de profit, rata datoriilor, creșterea veniturilor, lichiditate,
              stabilitatea personalului, dosare și rețea de conexiuni.
            </p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

function bucket(score: number) {
  if (score >= 70) return { color: "text-primary", label: "Risc scăzut", ring: "#1D9E75" };
  if (score >= 40) return { color: "text-[#E8B339]", label: "Risc mediu", ring: "#E8B339" };
  return { color: "text-destructive", label: "Risc ridicat", ring: "#E5484D" };
}
