import { motion } from "framer-motion";
import { Gavel, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { DosarEntry } from "@/lib/imocheck-api";

interface Props {
  loading?: boolean;
  error?: string | null;
  dosare?: DosarEntry[] | null;
}

export function DosareSection({ loading, error, dosare }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="p-5 bg-card border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Gavel className="h-4 w-4 text-primary" />
            <h3 className="text-base font-semibold">Dosare Instanță</h3>
          </div>
          {dosare && dosare.length > 0 && (
            <Badge className="bg-destructive text-destructive-foreground">
              {dosare.length} dosare găsite
            </Badge>
          )}
        </div>

        {loading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
            <Loader2 className="h-4 w-4 animate-spin" /> Se verifică portal.just.ro…
          </div>
        )}

        {!loading && error && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/30">
            <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground">
                Nu am putut interoga scraper-ul
              </p>
              <p className="text-xs text-muted-foreground mt-1">{error}</p>
            </div>
          </div>
        )}

        {!loading && !error && dosare && dosare.length === 0 && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/10 border border-primary/30">
            <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <p className="text-sm text-foreground">
              ✅ Nu au fost găsite dosare active pe portal.just.ro
            </p>
          </div>
        )}

        {!loading && !error && dosare && dosare.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/30">
              <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <p className="text-sm text-foreground">
                Atenție: firma figurează cu dosare active pe portalul instanțelor.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs text-muted-foreground border-b border-border">
                  <tr>
                    <th className="text-left py-2 pr-3">Instanță</th>
                    <th className="text-left py-2 px-3">Număr dosar</th>
                    <th className="text-left py-2 px-3">Dată</th>
                    <th className="text-left py-2 px-3">Obiect</th>
                    <th className="text-left py-2 px-3">Materie</th>
                    <th className="text-left py-2 pl-3">Stadiu</th>
                  </tr>
                </thead>
                <tbody>
                  {dosare.map((d, i) => (
                    <tr key={i} className="border-b border-border/50 last:border-0">
                      <td className="py-2 pr-3">{d.instanta}</td>
                      <td className="py-2 px-3 font-medium tabular-nums">{d.numar_dosar}</td>
                      <td className="py-2 px-3 text-muted-foreground tabular-nums">{d.data_dosar}</td>
                      <td className="py-2 px-3">{d.obiect}</td>
                      <td className="py-2 px-3 text-muted-foreground">{d.materie_juridica}</td>
                      <td className="py-2 pl-3">
                        <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                          {d.stadiu}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
