import { motion } from "framer-motion";
import { Building2, Calendar, Hash, MapPin, Phone, Printer, FileText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { BalanceEntry, CompanyInfo } from "@/lib/imocheck-api";

interface Props {
  cui: string;
  entries?: BalanceEntry[];
  info?: CompanyInfo | null;
  latestYear?: number;
}

export function CompanyHeader({ cui, entries = [], info, latestYear }: Props) {
  const latest = entries[entries.length - 1];
  const name = info?.denumire ?? latest?.denumire ?? `Firma CIF ${cui}`;
  const updated = latest?.updated_at
    ? new Date(latest.updated_at).toLocaleDateString("ro-RO")
    : `Bilanț ${latest?.year ?? latestYear ?? "curent"}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="p-6 bg-card border-border">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-lg bg-primary/15 grid place-items-center text-primary shrink-0">
            <Building2 className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-bold text-foreground">{name}</h2>
              {info?.radiata === true && (
                <Badge className="bg-destructive text-destructive-foreground">RADIATĂ</Badge>
              )}
              {info?.radiata === false && (
                <Badge className="bg-primary text-primary-foreground">ACTIVĂ</Badge>
              )}
              {info?.stare && (
                <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                  {info.stare}
                </Badge>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Hash className="h-3.5 w-3.5" /> CIF {cui}
              </span>
              {info?.numar_reg_com && (
                <span className="flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" /> Reg. Com. {info.numar_reg_com}
                </span>
              )}
              {latest?.caen_code && (
                <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                  CAEN {latest.caen_code}
                </Badge>
              )}
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" /> {updated}
              </span>
            </div>

            {(info?.adresa || info?.judet) && (
              <div className="flex items-start gap-1.5 mt-2 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span>
                  {info?.adresa}
                  {info?.judet ? `, jud. ${info.judet}` : ""}
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-muted-foreground">
              {info?.telefon && (
                <span className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" /> {info.telefon}
                </span>
              )}
              {info?.fax && (
                <span className="flex items-center gap-1.5">
                  <Printer className="h-3.5 w-3.5" /> {info.fax}
                </span>
              )}
              {info?.tva && <span className="flex items-center gap-1.5">TVA din {info.tva}</span>}
            </div>

            {latest?.caen_descriere && (
              <p className="text-sm text-muted-foreground mt-2">{latest.caen_descriere}</p>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
