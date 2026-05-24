import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Building2,
  AlertCircle,
  BarChart3,
  LayoutDashboard,
  Share2,
  MapPinned,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { CompanySearch } from "@/components/imocheck/CompanySearch";
import { CompanyHeader } from "@/components/imocheck/CompanyHeader";
import { KpiCards } from "@/components/imocheck/KpiCards";
import { FinancialCharts } from "@/components/imocheck/FinancialCharts";
import { RiskScore } from "@/components/imocheck/RiskScore";
import { DosareSection } from "@/components/imocheck/DosareSection";
import { CaracatitaSection } from "@/components/imocheck/CaracatitaSection";
import { DeveloperMapSection } from "@/components/imocheck/DeveloperMapSection";
import { LoginScreen } from "@/components/imocheck/LoginScreen";
import { DEMO_DEVELOPER_CUI } from "@/lib/developer-projects";
import {
  fetchCompanyBalances,
  fetchCompanyInfo,
  fetchDosare,
  fetchCaracatita,
  useFinancialData,
  formatMoney,
  getFallbackCompanyInfo,
} from "@/lib/imocheck-api";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ImoCheck · Analiză Firmă" },
      {
        name: "description",
        content:
          "Due diligence financiar pentru firme românești: KPI, evoluție cifră de afaceri, profit, datorii și scor de risc.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const [authenticated, setAuthenticated] = useState(false);

  if (!authenticated) {
    return <LoginScreen onAuthenticated={() => setAuthenticated(true)} />;
  }

  return <Dashboard onLogout={() => setAuthenticated(false)} />;
}

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [cui, setCui] = useState<string | null>(DEMO_DEVELOPER_CUI);
  const [currency, setCurrency] = useState<"RON" | "EUR">("RON");

  const finQuery = useFinancialData(cui);

  // Keep balances query for CompanyHeader meta (caen, denumire)
  const balancesQuery = useQuery({
    queryKey: ["balances", cui],
    queryFn: () => fetchCompanyBalances(cui!),
    enabled: !!cui,
    retry: false,
  });

  const infoQuery = useQuery({
    queryKey: ["company-info", cui],
    queryFn: () => fetchCompanyInfo(cui!),
    enabled: !!cui,
    retry: false,
  });

  const companyInfo = infoQuery.data ?? getFallbackCompanyInfo(cui);
  const denumire = companyInfo?.denumire;
  const dosareQuery = useQuery({
    queryKey: ["dosare", denumire],
    queryFn: () => fetchDosare(denumire!),
    enabled: !!denumire,
    retry: false,
  });

  const caracatitaQuery = useQuery({
    queryKey: ["caracatita", cui],
    queryFn: () => fetchCaracatita(cui!),
    enabled: !!cui,
    retry: false,
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-sidebar/60 backdrop-blur sticky top-0 z-10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-primary grid place-items-center text-primary-foreground">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight">ImoCheck</h1>
              <p className="text-[11px] text-muted-foreground leading-tight">
                Analiză Firmă · Agent ONRC
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <BarChart3 className="h-3.5 w-3.5 text-primary" />
              Date ANAF + openapi.ro
            </span>
            <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={onLogout}>
              <LogOut className="h-3.5 w-3.5" /> Ieșire
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6">
        <section className="space-y-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Analiză financiară firmă</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Introdu codul fiscal (CUI/CIF) pentru a vizualiza bilanțurile anuale, KPI și scor de
              risc.
            </p>
          </div>
          <CompanySearch
            onSearch={setCui}
            loading={finQuery.isFetching}
            initialValue={DEMO_DEVELOPER_CUI}
          />
        </section>

        {!cui && <EmptyState />}

        {finQuery.isFetching && <LoadingState />}

        {finQuery.isError && !finQuery.isFetching && (
          <ErrorState message={(finQuery.error as Error).message} />
        )}

        {finQuery.data && !finQuery.isFetching && (
          <div className="space-y-6">
            {(balancesQuery.data || companyInfo) && (
              <CompanyHeader
                cui={cui!}
                entries={balancesQuery.data ?? []}
                info={companyInfo}
                latestYear={finQuery.data.merged.at(-1)?.year}
              />
            )}

            {/* Source banner */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-muted-foreground">Surse:</span>
              <Badge
                variant="secondary"
                className={
                  finQuery.data.api2Ok
                    ? "bg-primary/15 text-primary border border-primary/30"
                    : "bg-muted text-muted-foreground"
                }
              >
                ANAF {finQuery.data.api2Ok ? "✓" : "indisponibil"}
              </Badge>
              <Badge
                variant="secondary"
                className={
                  finQuery.data.api1Ok
                    ? "bg-primary/15 text-primary border border-primary/30"
                    : "bg-muted text-muted-foreground"
                }
              >
                openapi.ro {finQuery.data.api1Ok ? "✓" : "indisponibil"}
              </Badge>
            </div>

            <Tabs defaultValue="analiza" className="w-full">
              <TabsList>
                <TabsTrigger value="analiza" className="gap-2">
                  <LayoutDashboard className="h-3.5 w-3.5" /> Analiză Firmă
                </TabsTrigger>
                <TabsTrigger value="retea" className="gap-2">
                  <Share2 className="h-3.5 w-3.5" /> Rețea Conexiuni
                </TabsTrigger>
                <TabsTrigger value="lucrari" className="gap-2">
                  <MapPinned className="h-3.5 w-3.5" /> Hartă Lucrări
                </TabsTrigger>
              </TabsList>

              <TabsContent value="analiza" className="space-y-6 mt-4">
                <KpiCards data={finQuery.data.merged} currency={currency} />
                <DosareSection
                  loading={dosareQuery.isFetching}
                  error={dosareQuery.isError ? (dosareQuery.error as Error).message : null}
                  dosare={dosareQuery.data ?? null}
                />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="lg:col-span-1">
                    <RiskScore
                      data={finQuery.data.merged}
                      dosareCount={dosareQuery.data?.length ?? 0}
                      radiata={companyInfo?.radiata}
                      firmeConexeCount={caracatitaQuery.data?.nr_firme_conexe ?? 0}
                    />
                  </div>
                  <div className="lg:col-span-2">
                    <Card className="p-5 bg-card border-border h-full">
                      <h3 className="text-base font-semibold mb-1">Sumar bilanțuri</h3>
                      <p className="text-xs text-muted-foreground mb-3">
                        {finQuery.data.merged.length} ani · {finQuery.data.merged[0].year}–
                        {finQuery.data.merged[finQuery.data.merged.length - 1].year}
                      </p>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="text-xs text-muted-foreground border-b border-border">
                            <tr>
                              <th className="text-left py-2 pr-3">An</th>
                              <th className="text-right py-2 px-3">Cifră afaceri</th>
                              <th className="text-right py-2 px-3">Profit</th>
                              <th className="text-right py-2 pl-3">Salariați</th>
                            </tr>
                          </thead>
                          <tbody>
                            {[...finQuery.data.merged].reverse().map((e) => (
                              <tr key={e.year} className="border-b border-border/50 last:border-0">
                                <td className="py-2 pr-3 font-medium">
                                  {e.year}
                                  {e.provisional && (
                                    <Badge className="ml-2 text-[10px] bg-amber-500/15 text-amber-500 border border-amber-500/30">
                                      provizoriu
                                    </Badge>
                                  )}
                                </td>
                                <td className="py-2 px-3 text-right tabular-nums">
                                  {formatMoney(
                                    currency === "EUR"
                                      ? e.cifra_afaceri / (e.curs_eur || 1)
                                      : e.cifra_afaceri,
                                    currency,
                                  )}
                                </td>
                                <td
                                  className={`py-2 px-3 text-right tabular-nums ${
                                    e.profit_net >= 0 ? "text-primary" : "text-destructive"
                                  }`}
                                >
                                  {formatMoney(
                                    currency === "EUR"
                                      ? e.profit_net / (e.curs_eur || 1)
                                      : e.profit_net,
                                    currency,
                                  )}
                                </td>
                                <td className="py-2 pl-3 text-right tabular-nums">
                                  {e.numar_salariati || "—"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </Card>
                  </div>
                </div>
                <FinancialCharts
                  data={finQuery.data.merged}
                  currency={currency}
                  onCurrencyChange={setCurrency}
                />
              </TabsContent>

              <TabsContent value="retea" className="mt-4">
                <CaracatitaSection
                  loading={caracatitaQuery.isFetching}
                  error={caracatitaQuery.isError ? (caracatitaQuery.error as Error).message : null}
                  data={caracatitaQuery.data ?? null}
                />
              </TabsContent>

              <TabsContent value="lucrari" className="mt-4">
                <DeveloperMapSection analysedCompanyName={companyInfo?.denumire} cui={cui} />
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>
    </div>
  );
}

function EmptyState() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <Card className="p-12 bg-card border-border border-dashed text-center">
        <div className="mx-auto h-14 w-14 rounded-full bg-primary/10 grid place-items-center mb-4">
          <Building2 className="h-7 w-7 text-primary" />
        </div>
        <h3 className="text-lg font-semibold">Începe o analiză</h3>
        <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
          Introdu codul fiscal al firmei pe care vrei să o verifici. Vei vedea evoluția financiară,
          KPI cheie și un scor de risc.
        </p>
      </Card>
    </motion.div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <Card className="p-6 bg-card border-destructive/40">
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
        <div>
          <h3 className="font-semibold">Nu am putut prelua datele</h3>
          <p className="text-sm text-muted-foreground mt-1">{message}</p>
          <p className="text-xs text-muted-foreground mt-2">
            Verifică dacă CUI-ul este corect (doar cifre, fără prefixul RO).
          </p>
        </div>
      </div>
    </Card>
  );
}

function LoadingState() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-24 w-full bg-card" />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-28 bg-card" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Skeleton className="h-72 bg-card" />
        <Skeleton className="h-72 bg-card" />
      </div>
    </div>
  );
}
