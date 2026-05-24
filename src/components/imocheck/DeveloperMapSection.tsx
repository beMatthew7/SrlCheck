import { useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  CircleDot,
  Clock3,
  Layers3,
  Maximize2,
  MapPinned,
  Minus,
  Plus,
  RotateCcw,
  Route,
  SquareStack,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  getDeveloperPortfolioForCompany,
  getDominantProjectCity,
  getDeveloperProjectStats,
  type DeveloperProject,
  type ProjectStatus,
} from "@/lib/developer-projects";

const STATUS_META: Record<
  ProjectStatus,
  { label: string; className: string; fill: string; stroke: string; icon: typeof CheckCircle2 }
> = {
  finalizata: {
    label: "Finalizate",
    className: "bg-destructive/15 text-destructive border-destructive/40",
    fill: "rgba(229, 72, 77, 0.62)",
    stroke: "#ff6b70",
    icon: CheckCircle2,
  },
  dezvoltare: {
    label: "In dezvoltare",
    className: "bg-amber-500/15 text-amber-300 border-amber-500/40",
    fill: "rgba(232, 179, 57, 0.68)",
    stroke: "#f7c948",
    icon: Clock3,
  },
};

const SHAPES = [
  [
    [-22, -12],
    [16, -18],
    [25, 5],
    [-8, 20],
    [-28, 6],
  ],
  [
    [-18, -16],
    [22, -12],
    [24, 15],
    [-16, 18],
  ],
  [
    [-28, -8],
    [-5, -22],
    [24, -5],
    [18, 19],
    [-22, 15],
  ],
  [
    [-15, -22],
    [20, -14],
    [30, 10],
    [4, 24],
    [-24, 9],
  ],
  [
    [-25, -15],
    [10, -21],
    [27, 0],
    [17, 22],
    [-20, 18],
  ],
  [
    [-20, -20],
    [18, -18],
    [26, 12],
    [-5, 26],
    [-27, 1],
  ],
];

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 560;
const TILE_SIZE = 256;
const MIN_TILE_ZOOM = 3;
const MAX_TILE_ZOOM = 14;
const MIN_MAP_SCALE = 0.45;
const MAX_MAP_SCALE = 5.5;

type FilterValue = "toate" | ProjectStatus;

interface Props {
  analysedCompanyName?: string | null;
  cui?: string | null;
}

export function DeveloperMapSection({ analysedCompanyName, cui }: Props) {
  const portfolio = useMemo(
    () => getDeveloperPortfolioForCompany(cui, analysedCompanyName),
    [analysedCompanyName, cui],
  );
  const projects = portfolio.projects;
  const [selectedId, setSelectedId] = useState(projects[0]?.id);
  const [filter, setFilter] = useState<FilterValue>("toate");
  const [expanded, setExpanded] = useState(false);

  const stats = useMemo(() => getDeveloperProjectStats(projects), [projects]);
  const dominantCity = useMemo(() => getDominantProjectCity(projects), [projects]);

  const filteredProjects = useMemo(() => {
    if (filter === "toate") return projects;
    return projects.filter((project) => project.status === filter);
  }, [filter, projects]);

  const selected = projects.find((project) => project.id === selectedId) ?? projects[0];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <PortfolioStat
          icon={<MapPinned className="h-4 w-4" />}
          label="Oras dominant"
          value={dominantCity.city}
          tone="text-primary"
          bg="bg-primary/10"
        />
        <PortfolioStat
          icon={<SquareStack className="h-4 w-4" />}
          label="Lucrari mapate"
          value={stats.total}
          tone="text-blue-300"
          bg="bg-blue-500/10"
        />
        <PortfolioStat
          icon={<CheckCircle2 className="h-4 w-4" />}
          label="Finalizate"
          value={stats.finalized}
          tone="text-destructive"
          bg="bg-destructive/10"
        />
        <PortfolioStat
          icon={<Clock3 className="h-4 w-4" />}
          label="In dezvoltare"
          value={stats.inDevelopment}
          tone="text-amber-300"
          bg="bg-amber-500/10"
        />
        <PortfolioStat
          icon={<Building2 className="h-4 w-4" />}
          label="Unitati estimate"
          value={stats.apartments}
          tone="text-emerald-300"
          bg="bg-emerald-500/10"
        />
      </div>

      <div className="space-y-4">
        <Card className="bg-card border-border overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-border flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h3 className="text-lg font-semibold">
                Harta oras activ: <span className="text-primary">{dominantCity.city}</span>
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Firma: {portfolio.developerName} · {dominantCity.count}/{stats.total} lucrari in
                orasul dominant · demo {portfolio.baseDataset}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-9 bg-background/70"
                onClick={() => setExpanded(true)}
              >
                <Maximize2 className="h-3.5 w-3.5" /> Expand
              </Button>
              <div className="inline-flex rounded-md border border-border bg-background/70 p-0.5">
                <Button
                  type="button"
                  size="sm"
                  variant={filter === "toate" ? "default" : "ghost"}
                  className="h-8"
                  onClick={() => setFilter("toate")}
                >
                  <Layers3 className="h-3.5 w-3.5" /> Toate
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={filter === "finalizata" ? "default" : "ghost"}
                  className="h-8"
                  onClick={() => setFilter("finalizata")}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Finalizate
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={filter === "dezvoltare" ? "default" : "ghost"}
                  className="h-8"
                  onClick={() => setFilter("dezvoltare")}
                >
                  <Clock3 className="h-3.5 w-3.5" /> In dezvoltare
                </Button>
              </div>
            </div>
          </div>

          <RealProjectMap
            projects={projects}
            filteredProjects={filteredProjects}
            selected={selected}
            setSelectedId={setSelectedId}
            dominantCity={dominantCity}
            portfolioName={portfolio.developerName}
            className="h-[680px] lg:h-[720px]"
          />
        </Card>

        <Dialog open={expanded} onOpenChange={setExpanded}>
          <DialogContent className="h-[92vh] max-w-[96vw] overflow-hidden p-0">
            <DialogHeader className="border-b border-border px-5 py-4 pr-12">
              <DialogTitle>
                Harta reala {dominantCity.city} · {portfolio.developerName}
              </DialogTitle>
              <DialogDescription>
                Zone rosii pentru finalizate, galben pentru lucrari in dezvoltare.
              </DialogDescription>
            </DialogHeader>
            <RealProjectMap
              projects={projects}
              filteredProjects={filteredProjects}
              selected={selected}
              setSelectedId={setSelectedId}
              dominantCity={dominantCity}
              portfolioName={portfolio.developerName}
              className="h-[calc(92vh-85px)]"
              expanded
            />
          </DialogContent>
        </Dialog>

        <div className="grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-4">
          <Card className="p-5 bg-card border-border">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-muted-foreground">Lucrare selectata</p>
                <h3 className="text-xl font-semibold mt-1">{selected.name}</h3>
              </div>
              <Badge variant="secondary" className={STATUS_META[selected.status].className}>
                {STATUS_META[selected.status].label}
              </Badge>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <InfoRow
                icon={<MapPinned className="h-4 w-4" />}
                label="Adresa"
                value={selected.address}
              />
              <InfoRow
                icon={<Route className="h-4 w-4" />}
                label="Zona"
                value={selected.district}
              />
              <InfoRow
                icon={<CircleDot className="h-4 w-4" />}
                label="Autorizatie"
                value={`${selected.certificateNo} · ${selected.issuedAt}`}
              />
              <InfoRow
                icon={<Building2 className="h-4 w-4" />}
                label="Scop"
                value={selected.scope}
              />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-border bg-background/60 p-3">
                <p className="text-xs text-muted-foreground">Apartamente</p>
                <p className="text-2xl font-semibold tabular-nums">{selected.apartments}</p>
              </div>
              <div className="rounded-lg border border-border bg-background/60 p-3">
                <p className="text-xs text-muted-foreground">Status</p>
                <p className="text-sm font-medium mt-1">{selected.statusDetail}</p>
              </div>
            </div>
          </Card>

          <Card className="p-5 bg-card border-border">
            <div className="flex items-center justify-between gap-3 mb-3">
              <h3 className="text-sm font-semibold">Istoric lucrari</h3>
              <Badge variant="secondary" className="bg-secondary text-muted-foreground">
                {stats.successRate}% finalizate
              </Badge>
            </div>
            <div className="space-y-2 max-h-[320px] overflow-auto pr-1">
              {projects.map((project) => {
                const meta = STATUS_META[project.status];
                const Icon = meta.icon;
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => setSelectedId(project.id)}
                    className={`w-full rounded-lg border p-3 text-left transition-colors ${
                      selected.id === project.id
                        ? "border-primary bg-primary/10"
                        : "border-border bg-background/50 hover:bg-secondary/60"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium leading-tight">{project.name}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {project.certificateNo} · {project.apartments} ap.
                        </p>
                      </div>
                      <Icon
                        className={`h-4 w-4 shrink-0 ${project.status === "finalizata" ? "text-destructive" : "text-amber-300"}`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          {cui && (
            <p className="text-xs text-muted-foreground px-1">
              CUI analizat: {cui}. Portofoliul hartii este un set demo, pregatit pentru prezentare
              si pentru conectare ulterioara la autorizatii reale.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function RealProjectMap({
  projects,
  filteredProjects,
  selected,
  setSelectedId,
  dominantCity,
  portfolioName,
  className,
  expanded = false,
}: {
  projects: DeveloperProject[];
  filteredProjects: DeveloperProject[];
  selected: DeveloperProject;
  setSelectedId: (id: string) => void;
  dominantCity: { city: string; count: number };
  portfolioName: string;
  className: string;
  expanded?: boolean;
}) {
  const frame = useMemo(() => buildMapFrame(projects), [projects]);
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<{
    clientX: number;
    clientY: number;
    x: number;
    y: number;
  } | null>(null);

  function projectToPoint(project: DeveloperProject) {
    const point = lngLatToGlobalPx(project.lat, project.lng, frame.zoom);
    return {
      x: (point.x - frame.minX) * frame.scale,
      y: (point.y - frame.minY) * frame.scale,
    };
  }

  function polygonPoints(project: DeveloperProject) {
    const point = projectToPoint(project);
    const shape = SHAPES[project.shape % SHAPES.length];
    const boost = expanded ? 1.18 : 1;
    return shape.map(([dx, dy]) => `${point.x + dx * boost},${point.y + dy * boost}`).join(" ");
  }

  function zoomBy(factor: number) {
    setView((current) => ({
      ...current,
      scale: clamp(current.scale * factor, MIN_MAP_SCALE, MAX_MAP_SCALE),
    }));
  }

  function resetView() {
    setView({ scale: 1, x: 0, y: 0 });
  }

  return (
    <div
      className={`relative overflow-hidden bg-[oklch(0.17_0.012_200)] ${className}`}
      onWheel={(event) => {
        event.preventDefault();
        const rect = event.currentTarget.getBoundingClientRect();
        const cursorX = ((event.clientX - rect.left) / rect.width) * MAP_WIDTH;
        const cursorY = ((event.clientY - rect.top) / rect.height) * MAP_HEIGHT;
        const factor = event.deltaY < 0 ? 1.16 : 0.86;

        setView((current) => {
          const nextScale = clamp(current.scale * factor, MIN_MAP_SCALE, MAX_MAP_SCALE);
          const ratio = nextScale / current.scale;

          return {
            scale: nextScale,
            x: cursorX - (cursorX - current.x) * ratio,
            y: cursorY - (cursorY - current.y) * ratio,
          };
        });
      }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragStart({
          clientX: event.clientX,
          clientY: event.clientY,
          x: view.x,
          y: view.y,
        });
      }}
      onPointerMove={(event) => {
        if (!dragStart) return;
        const rect = event.currentTarget.getBoundingClientRect();
        const dx = ((event.clientX - dragStart.clientX) / rect.width) * MAP_WIDTH;
        const dy = ((event.clientY - dragStart.clientY) / rect.height) * MAP_HEIGHT;
        setView((current) => ({
          ...current,
          x: dragStart.x + dx,
          y: dragStart.y + dy,
        }));
      }}
      onPointerUp={(event) => {
        event.currentTarget.releasePointerCapture(event.pointerId);
        setDragStart(null);
      }}
      onPointerCancel={() => setDragStart(null)}
      style={{ cursor: dragStart ? "grabbing" : "grab" }}
    >
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        role="img"
        aria-label={`Harta reala lucrari ${portfolioName} in ${dominantCity.city}`}
        className="h-full w-full"
      >
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#0b1518" />
        <g transform={`translate(${view.x} ${view.y}) scale(${view.scale})`}>
          {frame.tiles.map((tile) => (
            <image
              key={`${tile.x}-${tile.y}`}
              href={`https://tile.openstreetmap.org/${frame.zoom}/${tile.x}/${tile.y}.png`}
              x={(tile.x * TILE_SIZE - frame.minX) * frame.scale}
              y={(tile.y * TILE_SIZE - frame.minY) * frame.scale}
              width={TILE_SIZE * frame.scale + 0.5}
              height={TILE_SIZE * frame.scale + 0.5}
              preserveAspectRatio="none"
              style={{
                filter: "invert(0.92) hue-rotate(155deg) saturate(0.58) brightness(0.72)",
              }}
            />
          ))}
          <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="rgba(4, 20, 17, 0.28)" />

          {filteredProjects.map((project) => {
            const meta = STATUS_META[project.status];
            const point = projectToPoint(project);
            const active = project.id === selected?.id;
            const labelToLeft = point.x > MAP_WIDTH - 170;
            const labelBelow = point.y < 54;
            return (
              <g
                key={project.id}
                role="button"
                tabIndex={0}
                aria-label={`${project.name}, ${meta.label}`}
                onClick={() => setSelectedId(project.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") setSelectedId(project.id);
                }}
                className="cursor-pointer outline-none"
              >
                <polygon
                  points={polygonPoints(project)}
                  fill={meta.fill}
                  stroke={active ? "#ffffff" : meta.stroke}
                  strokeWidth={active ? 4 : 2}
                  opacity={active ? 1 : 0.9}
                />
                <circle cx={point.x} cy={point.y} r={active ? 5 : 3} fill="#f8fafc" />
                <text
                  x={labelToLeft ? point.x - 13 : point.x + 13}
                  y={labelBelow ? point.y + 22 : point.y - 12}
                  fill="rgba(248,250,252,0.95)"
                  fontSize={active ? 15 : 12}
                  fontWeight={active ? 700 : 600}
                  textAnchor={labelToLeft ? "end" : "start"}
                  paintOrder="stroke"
                  stroke="rgba(5,12,14,0.78)"
                  strokeWidth="4"
                >
                  {project.name}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      <div
        className="absolute left-4 top-4 flex items-center gap-1 rounded-md border border-border bg-background/85 p-1 backdrop-blur"
        onPointerDown={(event) => event.stopPropagation()}
        onWheel={(event) => event.stopPropagation()}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          aria-label="Mareste harta"
          onClick={() => zoomBy(1.25)}
        >
          <Plus className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          aria-label="Micsoreaza harta"
          onClick={() => zoomBy(0.8)}
        >
          <Minus className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          aria-label="Reseteaza harta"
          onClick={resetView}
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
        <span className="px-2 text-xs text-muted-foreground tabular-nums">
          {Math.round(view.scale * 100)}%
        </span>
      </div>

      <div className="absolute left-4 bottom-4 flex flex-wrap gap-2 text-xs">
        <LegendPill status="finalizata" />
        <LegendPill status="dezvoltare" />
      </div>

      <div className="absolute right-4 top-4 rounded-lg border border-border bg-background/85 px-4 py-3 text-sm backdrop-blur">
        <p className="text-xs text-muted-foreground">Focalizare oras</p>
        <p className="font-semibold text-foreground">{dominantCity.city}</p>
        <p className="text-xs text-muted-foreground">
          {dominantCity.count} lucrari pentru firma curenta
        </p>
      </div>

      <div className="absolute right-4 bottom-4 rounded-md border border-border bg-background/85 px-3 py-1.5 text-[11px] text-muted-foreground backdrop-blur">
        Drag pentru mutare · scroll pentru zoom · © OpenStreetMap contributors
      </div>
    </div>
  );
}

function buildMapFrame(projects: DeveloperProject[]) {
  for (let zoom = MAX_TILE_ZOOM; zoom >= MIN_TILE_ZOOM; zoom -= 1) {
    const frame = createFrameForZoom(projects, zoom);
    if (frame.tiles.length <= 90 || zoom === MIN_TILE_ZOOM) {
      return frame;
    }
  }

  return createFrameForZoom(projects, MIN_TILE_ZOOM);
}

function createFrameForZoom(projects: DeveloperProject[], zoom: number) {
  const points = projects.map((project) => lngLatToGlobalPx(project.lat, project.lng, zoom));
  let minX = Math.min(...points.map((point) => point.x));
  let maxX = Math.max(...points.map((point) => point.x));
  let minY = Math.min(...points.map((point) => point.y));
  let maxY = Math.max(...points.map((point) => point.y));

  const padding = TILE_SIZE * 0.85;
  minX -= padding;
  maxX += padding;
  minY -= padding;
  maxY += padding;

  const width = maxX - minX;
  const height = maxY - minY;
  const targetAspect = MAP_WIDTH / MAP_HEIGHT;
  const currentAspect = width / height;

  if (currentAspect < targetAspect) {
    const nextWidth = height * targetAspect;
    const delta = (nextWidth - width) / 2;
    minX -= delta;
    maxX += delta;
  } else {
    const nextHeight = width / targetAspect;
    const delta = (nextHeight - height) / 2;
    minY -= delta;
    maxY += delta;
  }

  const scale = MAP_WIDTH / (maxX - minX);
  const maxTileIndex = 2 ** zoom - 1;
  const minTileX = Math.floor(clamp(minX / TILE_SIZE, 0, maxTileIndex));
  const maxTileX = Math.floor(clamp(maxX / TILE_SIZE, 0, maxTileIndex));
  const minTileY = Math.floor(clamp(minY / TILE_SIZE, 0, maxTileIndex));
  const maxTileY = Math.floor(clamp(maxY / TILE_SIZE, 0, maxTileIndex));
  const tiles: Array<{ x: number; y: number }> = [];

  for (let x = minTileX; x <= maxTileX; x += 1) {
    for (let y = minTileY; y <= maxTileY; y += 1) {
      tiles.push({ x, y });
    }
  }

  return { minX, minY, scale, tiles, zoom };
}

function lngLatToGlobalPx(lat: number, lng: number, zoom: number) {
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const mapSize = TILE_SIZE * 2 ** zoom;
  const x = ((lng + 180) / 360) * mapSize;
  const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * mapSize;
  return { x, y };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function PortfolioStat({
  icon,
  label,
  value,
  tone,
  bg,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  tone: string;
  bg: string;
}) {
  return (
    <Card className="p-4 bg-card border-border">
      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
        <span className={`h-7 w-7 rounded-md grid place-items-center ${bg} ${tone}`}>{icon}</span>
        {label}
      </div>
      <div className={`text-2xl font-semibold tabular-nums ${tone}`}>{value}</div>
    </Card>
  );
}

function LegendPill({ status }: { status: ProjectStatus }) {
  const meta = STATUS_META[status];
  return (
    <span className="inline-flex items-center gap-2 rounded-md border border-border bg-background/85 px-3 py-1.5 text-muted-foreground backdrop-blur">
      <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: meta.stroke }} />
      {meta.label}
    </span>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-primary">{icon}</span>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-medium leading-snug">{value}</p>
      </div>
    </div>
  );
}
