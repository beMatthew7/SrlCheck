import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Building2, User, Network } from "lucide-react";

export interface FirmaPrincipalaData {
  denumire: string;
  cui: string;
  [key: string]: unknown;
}
export interface PersoanaData {
  nume: string;
  calitate: string;
  data_nastere?: string;
  [key: string]: unknown;
}
export interface FirmaConexaData {
  denumire: string;
  cui: string;
  judet?: string;
  persoane_comune: string[];
  [key: string]: unknown;
}

const hiddenHandle = { opacity: 0, pointerEvents: "none" as const, background: "transparent", border: "none" };

export function FirmaPrincipalaNode({ data }: NodeProps) {
  const d = data as FirmaPrincipalaData;
  return (
    <div className="relative caracatita-pulse" style={{ width: 140, height: 140 }}>
      <Handle type="source" position={Position.Right} style={hiddenHandle} />
      <Handle type="target" position={Position.Left} style={hiddenHandle} />
      <div
        className="w-full h-full rounded-full flex flex-col items-center justify-center text-center px-3"
        style={{
          background: "radial-gradient(circle at 30% 30%, #1D9E75 0%, #0a5940 100%)",
          border: "3px solid #4ade80",
          boxShadow: "0 0 30px rgba(29,158,117,0.6)",
        }}
      >
        <div className="text-white font-bold text-[13px] leading-tight line-clamp-3">{d.denumire}</div>
        <div className="text-gray-300 text-[10px] mt-1">CUI {d.cui}</div>
      </div>
      <span
        className="absolute -top-1 -right-1 text-[9px] font-bold uppercase tracking-wider text-emerald-950 bg-emerald-400 px-2 py-0.5 rounded-full shadow-md"
      >
        Firma
      </span>
    </div>
  );
}

export function PersoanaNode({ data }: NodeProps) {
  const d = data as PersoanaData;
  return (
    <div
      className="group rounded-xl p-3 transition-all"
      style={{
        width: 160,
        background: "linear-gradient(135deg, #92400e 0%, #78350f 100%)",
        border: "2px solid #f59e0b",
        boxShadow: "0 4px 15px rgba(245,158,11,0.3)",
      }}
    >
      <Handle type="target" position={Position.Left} style={hiddenHandle} />
      <Handle type="source" position={Position.Right} style={hiddenHandle} />
      <style>{`
        .persoana-node-wrap:hover > div { border-color: #fcd34d !important; box-shadow: 0 6px 22px rgba(245,158,11,0.55) !important; }
      `}</style>
      <div className="flex items-center gap-1.5 text-amber-300 text-[9px] uppercase tracking-wider font-semibold">
        <User className="h-3 w-3" />
        <span className="truncate">{d.calitate}</span>
      </div>
      <div className="text-white font-bold text-[12px] mt-1 leading-tight">{d.nume}</div>
      <div className="text-gray-300 text-[10px] mt-1">{d.data_nastere ?? "—"}</div>
    </div>
  );
}

export function FirmaConexaNode({ data }: NodeProps) {
  const d = data as FirmaConexaData;
  const nrComune = d.persoane_comune?.length ?? 0;
  return (
    <div
      className="rounded-xl p-2.5"
      style={{
        width: 150,
        background: "linear-gradient(135deg, #1e3a5f 0%, #1e3a8a 100%)",
        border: "2px solid #3b82f6",
        boxShadow: "0 4px 12px rgba(59,130,246,0.25)",
      }}
    >
      <Handle type="target" position={Position.Left} style={hiddenHandle} />
      <Handle type="source" position={Position.Right} style={hiddenHandle} />
      <div className="flex items-center gap-1.5 text-blue-300 text-[9px] uppercase tracking-wider font-semibold">
        <Building2 className="h-3 w-3" />
        <span>Firma Conexă</span>
      </div>
      <div
        className="text-white font-bold text-[11px] mt-1 leading-tight overflow-hidden"
        style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}
      >
        {d.denumire}
      </div>
      <div className="flex items-center justify-between mt-1.5">
        <span className="text-gray-300 text-[10px]">{d.judet ?? "—"}</span>
        {nrComune > 0 && (
          <span className="inline-flex items-center gap-1 bg-blue-500/30 text-blue-100 text-[9px] font-semibold px-1.5 py-0.5 rounded-full">
            <Network className="h-2.5 w-2.5" />
            {nrComune}
          </span>
        )}
      </div>
    </div>
  );
}

export const caracatitaNodeTypes = {
  firmaPrincipala: FirmaPrincipalaNode,
  persoana: PersoanaNode,
  firmaConexa: FirmaConexaNode,
};
