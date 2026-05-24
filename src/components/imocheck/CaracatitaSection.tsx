import { ClientOnly } from "@tanstack/react-router";
import { Users, Network, ShieldAlert, Loader2, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { CaracatitaGraph } from "./CaracatitaGraph";
import type { CaracatitaData } from "@/lib/imocheck-api";

interface Props {
  loading: boolean;
  error: string | null;
  data: CaracatitaData | null;
}

export function CaracatitaSection({ loading, error, data }: Props) {
  if (loading) {
    return (
      <Card className="p-12 bg-card border-border text-center">
        <Loader2 className="h-8 w-8 text-primary animate-spin mx-auto mb-3" />
        <p className="text-sm font-medium">Se analizează rețeaua de conexiuni...</p>
        <p className="text-xs text-muted-foreground mt-1">
          Prima rulare poate dura ~2 minute (descărcare date ONRC).
        </p>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-6 bg-card border-destructive/40">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
          <div>
            <h3 className="font-semibold">Nu s-au găsit conexiuni</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Nu există date de rețea pentru acest CUI sau serviciul nu rulează.
            </p>
            <p className="text-xs text-muted-foreground mt-2">{error}</p>
          </div>
        </div>
      </Card>
    );
  }

  if (!data) return null;

  const adminCount = data.reprezentanti?.length ?? 0;
  const conexeCount = data.nr_firme_conexe ?? data.firme_conexe?.length ?? 0;

  let riskLabel = "Scăzut";
  let riskColor = "text-primary";
  let riskBg = "bg-primary/10";
  if (conexeCount > 15) {
    riskLabel = "Ridicat";
    riskColor = "text-destructive";
    riskBg = "bg-destructive/10";
  } else if (conexeCount >= 5) {
    riskLabel = "Mediu";
    riskColor = "text-amber-400";
    riskBg = "bg-amber-500/10";
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          icon={<Users className="h-4 w-4" />}
          label="Administratori găsiți"
          value={adminCount}
          accent="text-amber-400"
          bg="bg-amber-500/10"
        />
        <StatCard
          icon={<Network className="h-4 w-4" />}
          label="Firme conexe"
          value={conexeCount}
          accent="text-blue-400"
          bg="bg-blue-500/10"
        />
        <StatCard
          icon={<ShieldAlert className="h-4 w-4" />}
          label="Risc rețea"
          value={riskLabel}
          accent={riskColor}
          bg={riskBg}
        />
      </div>

      <ClientOnly fallback={<div className="h-[600px] rounded-xl border border-border bg-card" />}>
        <CaracatitaGraph data={data} />
      </ClientOnly>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5 bg-card border-border">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Users className="h-4 w-4 text-amber-400" /> Reprezentanți
          </h3>
          {adminCount === 0 ? (
            <p className="text-xs text-muted-foreground">Niciun reprezentant identificat.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nume</TableHead>
                  <TableHead>Calitate</TableHead>
                  <TableHead>Dată naștere</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.reprezentanti.map((r, i) => (
                  <TableRow key={`${r.nume}-${i}`}>
                    <TableCell className="font-medium">{r.nume}</TableCell>
                    <TableCell className="capitalize text-xs">{r.calitate}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {r.data_nastere ?? "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>

        <Card className="p-5 bg-card border-border">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Network className="h-4 w-4 text-blue-400" /> Firme conexe
          </h3>
          {conexeCount === 0 ? (
            <p className="text-xs text-muted-foreground">Nicio firmă conexă găsită.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Denumire</TableHead>
                  <TableHead>CUI</TableHead>
                  <TableHead>Județ</TableHead>
                  <TableHead>Persoane comune</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.firme_conexe.map((f, i) => (
                  <TableRow key={`${f.cui}-${i}`}>
                    <TableCell className="font-medium text-xs">{f.denumire}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{f.cui}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{f.judet ?? "—"}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {(f.persoane_comune ?? []).map((p) => (
                          <Badge key={p} variant="secondary" className="text-[10px]">
                            {p}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  accent,
  bg,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  accent: string;
  bg: string;
}) {
  return (
    <Card className="p-4 bg-card border-border">
      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
        <span className={`h-7 w-7 rounded-md grid place-items-center ${bg} ${accent}`}>{icon}</span>
        {label}
      </div>
      <div className={`text-2xl font-semibold ${accent}`}>{value}</div>
    </Card>
  );
}
