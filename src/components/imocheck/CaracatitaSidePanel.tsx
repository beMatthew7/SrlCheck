import { X, User, Building2, Calendar, Hash, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { CaracatitaData } from "@/lib/imocheck-api";

export interface SelectedNodeInfo {
  type: "persoana" | "firmaConexa";
  id: string;
}

interface Props {
  selected: SelectedNodeInfo | null;
  data: CaracatitaData;
  onClose: () => void;
}

export function CaracatitaSidePanel({ selected, data, onClose }: Props) {
  const open = !!selected;

  let content: React.ReactNode = null;
  if (selected?.type === "persoana") {
    const numePers = selected.id.replace(/^pers-/, "");
    const persoana = data.reprezentanti.find((r) => r.nume === numePers);
    const firme = data.firme_conexe.filter((f) => (f.persoane_comune ?? []).includes(numePers));
    content = persoana && (
      <>
        <div className="flex items-center gap-2 text-amber-400 text-xs uppercase tracking-wider font-semibold">
          <User className="h-4 w-4" /> Persoană
        </div>
        <h2 className="text-xl font-bold mt-2">{persoana.nume}</h2>
        <div className="mt-4 space-y-2 text-sm">
          <Row icon={<Hash className="h-3.5 w-3.5" />} label="Calitate" value={persoana.calitate} />
          <Row icon={<Calendar className="h-3.5 w-3.5" />} label="Data nașterii" value={persoana.data_nastere ?? "—"} />
        </div>
        <div className="mt-6">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
            Firme asociate ({firme.length})
          </h3>
          <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
            {firme.length === 0 && <p className="text-xs text-muted-foreground">Nicio firmă conexă.</p>}
            {firme.map((f, i) => (
              <div key={`${f.cui}-${i}`} className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/30">
                <div className="text-xs font-semibold">{f.denumire}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">CUI {f.cui} · {f.judet ?? "—"}</div>
              </div>
            ))}
          </div>
        </div>
      </>
    );
  } else if (selected?.type === "firmaConexa") {
    const id = selected.id.replace(/^conexa-/, "");
    const [cui] = id.split("__");
    const firma = data.firme_conexe.find((f) => f.cui === cui) ?? data.firme_conexe[Number(id) || 0];
    content = firma && (
      <>
        <div className="flex items-center gap-2 text-blue-400 text-xs uppercase tracking-wider font-semibold">
          <Building2 className="h-4 w-4" /> Firmă conexă
        </div>
        <h2 className="text-xl font-bold mt-2">{firma.denumire}</h2>
        <div className="mt-4 space-y-2 text-sm">
          <Row icon={<Hash className="h-3.5 w-3.5" />} label="CUI" value={firma.cui} />
          <Row icon={<MapPin className="h-3.5 w-3.5" />} label="Județ" value={firma.judet ?? "—"} />
        </div>
        <div className="mt-6">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" /> Persoane comune ({firma.persoane_comune?.length ?? 0})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(firma.persoane_comune ?? []).map((p) => (
              <Badge key={p} variant="secondary" className="text-[10px]">{p}</Badge>
            ))}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      )}
      <aside
        className={`fixed top-0 right-0 z-50 h-full w-[320px] bg-card border-l border-border shadow-2xl transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 h-8 w-8 grid place-items-center rounded-md hover:bg-muted transition"
          aria-label="Închide"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="p-6 pt-12 h-full overflow-y-auto">{content}</div>
      </aside>
    </>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">{icon}</span>
      <span className="text-muted-foreground text-xs w-28">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
