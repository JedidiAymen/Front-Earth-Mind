import { useState, useEffect } from "react"
import { Flame, Wind, TreePine, Waves, Droplets, SlidersHorizontal, X, Navigation, Radio, AlertTriangle, MapPin, Clock, Crosshair, Download } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import GeoMap from "@/components/ui/geo-map"

// ── Mock Data ──────────────────────────────────────────────────────────────────

const HOTSPOTS = [
  {
    id: 1, lat: 36.50, lng: 8.78, type: "fire", icon: Flame, color: "#ef4444",
    label: "Kroumirie Wildfire — Jendouba", severity: "Critical",
    coords: "36.5012, 8.7824", area: "38 km²", detected: "2026-04-24 14:32 UTC",
    status: "Active", confidence: 96,
    actions: ["Deploy aerial fire unit", "Alert local brigades", "Document with SAR imagery"],
  },
  {
    id: 2, lat: 33.88, lng: 9.88, type: "pollution", icon: Wind, color: "#f97316",
    label: "Gabès Gulf — Industrial Effluent", severity: "Critical",
    coords: "33.8836, 9.8771", area: "112 km²", detected: "2026-04-24 10:15 UTC",
    status: "Active", confidence: 94,
    actions: ["Emergency containment", "Alert coast guard", "Water quality testing"],
  },
  {
    id: 3, lat: 36.95, lng: 8.76, type: "deforestation", icon: TreePine, color: "#a16207",
    label: "Cork Oak Illegal Logging — Tabarka", severity: "Critical",
    coords: "36.9541, 8.7589", area: "24 km²", detected: "2026-04-23 08:47 UTC",
    status: "Active", confidence: 91,
    actions: ["Alert Tunisian authorities", "Satellite documentation", "NGO coordination call"],
  },
  {
    id: 4, lat: 36.90, lng: 9.97, type: "flood", icon: Waves, color: "#3b82f6",
    label: "Medjerda Valley — Flash Flood Risk", severity: "Warning",
    coords: "36.9021, 9.9712", area: "85 km²", detected: "2026-04-24 16:00 UTC",
    status: "Worsening", confidence: 82,
    actions: ["Pre-position supplies", "Coordinate evacuation", "Monitor hydrological sensors"],
  },
  {
    id: 5, lat: 37.28, lng: 9.87, type: "pollution", icon: Wind, color: "#f97316",
    label: "Bizerte Bay — Fuel Oil Spill", severity: "Warning",
    coords: "37.2747, 9.8739", area: "4.2 km²", detected: "2026-04-22 22:00 UTC",
    status: "Contained", confidence: 88,
    actions: ["Satellite monitoring", "Wind drift tracking", "Daily NDVI comparison"],
  },
  {
    id: 6, lat: 35.17, lng: 8.83, type: "deforestation", icon: TreePine, color: "#a16207",
    label: "Kasserine — Soil Erosion Zone", severity: "Info",
    coords: "35.1676, 8.8293", area: "52 km²", detected: "2026-04-24 06:20 UTC",
    status: "Monitoring", confidence: 74,
    actions: ["Schedule drone survey", "Cross-reference NDVI data", "Community alert"],
  },
  {
    id: 7, lat: 36.81, lng: 10.18, type: "pollution", icon: Wind, color: "#f97316",
    label: "Greater Tunis — AQI Spike", severity: "Warning",
    coords: "36.8190, 10.1658", area: "290 km²", detected: "2026-04-24 18:45 UTC",
    status: "Active", confidence: 89,
    actions: ["AQI monitoring", "Emission source tracking", "Health alert broadcast"],
  },
  {
    id: 8, lat: 34.74, lng: 10.76, type: "pollution", icon: Wind, color: "#f97316",
    label: "Sfax Industrial Zone — PM2.5", severity: "Warning",
    coords: "34.7406, 10.7603", area: "65 km²", detected: "2026-04-23 14:00 UTC",
    status: "Monitoring", confidence: 85,
    actions: ["Pre-position emergency kits", "Map high-risk zones", "Community outreach"],
  },
  {
    id: 9, lat: 37.17, lng: 9.67, type: "drought", icon: Droplets, color: "#eab308",
    label: "Ichkeul Wetland — Water Stress", severity: "Warning",
    coords: "37.1693, 9.6667", area: "80 km²", detected: "2026-04-24 09:30 UTC",
    status: "Monitoring", confidence: 80,
    actions: ["Ground verification", "Legal documentation", "Authority notification"],
  },
  {
    id: 10, lat: 36.80, lng: 11.10, type: "flood", icon: Waves, color: "#3b82f6",
    label: "Cap Bon — Coastal Erosion", severity: "Info",
    coords: "36.7833, 11.0833", area: "12 km²", detected: "2026-04-24 12:00 UTC",
    status: "Monitoring", confidence: 65,
    actions: ["Weather monitoring", "Coastal advisory", "Sensor calibration check"],
  },
  {
    id: 11, lat: 34.43, lng: 8.78, type: "pollution", icon: Wind, color: "#f97316",
    label: "Gafsa — Phosphate Dust Plume", severity: "Warning",
    coords: "34.4311, 8.7757", area: "140 km²", detected: "2026-04-24 07:00 UTC",
    status: "Improving", confidence: 83,
    actions: ["AQI monitoring", "Emission source tracking", "Health alert broadcast"],
  },
  {
    id: 12, lat: 33.87, lng: 10.87, type: "flood", icon: Waves, color: "#3b82f6",
    label: "Djerba — Marine Biodiversity Alert", severity: "Critical",
    coords: "33.8667, 10.8667", area: "55 km²", detected: "2026-04-24 11:30 UTC",
    status: "Active", confidence: 92,
    actions: ["Deploy marine unit", "Smoke dispersion modelling", "Community evacuation"],
  },
]

const SAT_PASSES = [
  { name: "Sentinel-2A", region: "North Tunisia", eta: "in 8 min", coverage: "Bizerte + Jendouba" },
  { name: "Landsat-9", region: "Central Tunisia", eta: "in 23 min", coverage: "Sfax + Kasserine" },
  { name: "EarthMind-SAT-1", region: "South Tunisia", eta: "in 41 min", coverage: "Gafsa + Djerba" },
]

const TYPE_CONFIG = [
  { key: "fire", label: "Wildfires", color: "#ef4444", icon: Flame },
  { key: "pollution", label: "Pollution Zones", color: "#f97316", icon: Wind },
  { key: "deforestation", label: "Deforestation", color: "#a16207", icon: TreePine },
  { key: "flood", label: "Flooding", color: "#3b82f6", icon: Waves },
  { key: "drought", label: "Drought Risk", color: "#eab308", icon: Droplets },
  { key: "sensors", label: "Sensor Network", color: "#a855f7", icon: Radio },
]

const INCIDENT_COUNTS = { fire: 3, pollution: 5, deforestation: 4, flood: 3, drought: 2, sensors: 0 }

// ── Component ──────────────────────────────────────────────────────────────────

export default function CrisisMapPage() {
  const [layers, setLayers] = useState<Record<string, boolean>>({
    fire: true, pollution: true, deforestation: true, flood: true, drought: false, sensors: false,
  })
  const [selected, setSelected] = useState<typeof HOTSPOTS[0] | null>(null)
  const [pulsing, setPulsing] = useState<number[]>([])
  const [region, setRegion] = useState("all")
  const [severity, setSeverity] = useState("all")
  const [search, setSearch] = useState("")

  useEffect(() => {
    const interval = setInterval(() => {
      const id = HOTSPOTS[Math.floor(Math.random() * HOTSPOTS.length)].id
      setPulsing([id])
      setTimeout(() => setPulsing([]), 2500)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const visibleHotspots = HOTSPOTS.filter(h => {
    if (!layers[h.type]) return false
    if (severity !== "all" && h.severity !== severity) return false
    if (search && !h.label.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const totalActive = Object.entries(INCIDENT_COUNTS).reduce((a, [k, v]) => a + (layers[k] ? v : 0), 0)

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 56px)" }}>

      {/* Filter Bar */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border/50 bg-card/50 backdrop-blur-sm shrink-0 flex-wrap">
        <Select value={region} onValueChange={setRegion}>
          <SelectTrigger className="h-8 w-40 text-xs"><SelectValue placeholder="All Regions" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Regions</SelectItem>
            <SelectItem value="jendouba">Jendouba</SelectItem>
            <SelectItem value="gabes">Gabès</SelectItem>
            <SelectItem value="tunis">Tunis</SelectItem>
            <SelectItem value="sfax">Sfax</SelectItem>
            <SelectItem value="bizerte">Bizerte</SelectItem>
            <SelectItem value="kasserine">Kasserine</SelectItem>
          </SelectContent>
        </Select>
        <Select value={severity} onValueChange={setSeverity}>
          <SelectTrigger className="h-8 w-36 text-xs"><SelectValue placeholder="All Severities" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severities</SelectItem>
            <SelectItem value="Critical">Critical</SelectItem>
            <SelectItem value="Warning">Warning</SelectItem>
            <SelectItem value="Info">Info</SelectItem>
          </SelectContent>
        </Select>
        <div className="relative">
          <Input
            className="h-8 w-48 text-xs pl-7"
            placeholder="Search incidents..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <Crosshair className="absolute left-2 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
        </div>
        <Button size="sm" variant="outline" className="h-8 text-xs gap-1 ml-auto">
          <Download className="size-3.5" /> Export Data
        </Button>
      </div>

      {/* Map Area */}
      <div className="relative flex-1 overflow-hidden">

        {/* Leaflet map — fills entire area */}
        <div className="absolute inset-0">
          <GeoMap
            center={[34, 9]}
            zoom={6}
            interactive
            markers={visibleHotspots.map(h => ({
              id: h.id,
              lat: h.lat,
              lng: h.lng,
              color: h.color,
              label: h.label,
              sublabel: `${h.severity} · ${h.coords}`,
              pulsing: pulsing.includes(h.id),
              selected: selected?.id === h.id,
              onClick: () => setSelected(selected?.id === h.id ? null : h),
            }))}
          />
        </div>

        {/* Layer Control Panel (top-left) */}
        <Card className="absolute top-3 left-3 w-52 z-[1000] shadow-xl bg-card/90 backdrop-blur-sm">
          <CardHeader className="pb-2 pt-3">
            <CardTitle className="text-xs flex items-center gap-2">
              <SlidersHorizontal className="size-3.5 text-primary" /> Map Layers
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pb-3">
            {TYPE_CONFIG.map((t) => (
              <div key={t.key} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="size-3 rounded-full shrink-0" style={{ background: t.color }} />
                  <Label className="text-xs cursor-pointer">{t.label}</Label>
                </div>
                <Switch
                  size="sm"
                  checked={layers[t.key]}
                  onCheckedChange={v => setLayers(prev => ({ ...prev, [t.key]: v }))}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Active Incidents (top-right) */}
        <Card className="absolute top-3 right-3 w-44 z-[1000] shadow-xl bg-card/90 backdrop-blur-sm">
          <CardHeader className="pb-2 pt-3">
            <CardTitle className="text-xs">Active Incidents</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 pb-3">
            {TYPE_CONFIG.slice(0, 4).map((t) => (
              <div key={t.key} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full" style={{ background: t.color }} />
                  <span className="text-muted-foreground">{t.label.split(" ")[0]}</span>
                </div>
                <span className="font-mono font-semibold">{layers[t.key] ? INCIDENT_COUNTS[t.key as keyof typeof INCIDENT_COUNTS] : "–"}</span>
              </div>
            ))}
            <Separator className="my-1" />
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">Total</span>
              <span className="font-mono font-bold text-primary">{totalActive}</span>
            </div>
          </CardContent>
        </Card>

        {/* Satellite Passes (right side) */}
        <Card className="absolute top-3 right-48 w-52 z-[1000] shadow-xl bg-card/90 backdrop-blur-sm">
          <CardHeader className="pb-2 pt-3">
            <CardTitle className="text-xs flex items-center gap-2">
              <Navigation className="size-3.5 text-primary" /> Satellite Passes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pb-3">
            {SAT_PASSES.map((s) => (
              <div key={s.name} className="rounded-lg bg-muted/40 p-2">
                <p className="text-[11px] font-semibold">{s.name}</p>
                <p className="text-[10px] text-muted-foreground">{s.coverage}</p>
                <p className="text-[10px] text-primary font-mono font-semibold">{s.eta}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Bottom Detail Panel */}
        {selected && (
          <div
            className="absolute bottom-0 left-0 right-0 z-[1001] animate-slide-up shadow-2xl"
            style={{ background: "var(--card)" }}
          >
            {/* Severity color band */}
            <div className="h-1 w-full" style={{ background: selected.color }} />
            <div className="p-4">
              <div className="max-w-5xl mx-auto">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="size-12 rounded-xl flex items-center justify-center shrink-0 border"
                      style={{ background: selected.color + "18", borderColor: selected.color + "44" }}
                    >
                      <selected.icon className="size-6" style={{ color: selected.color }} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span
                          className="text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest"
                          style={{ background: selected.color + "22", color: selected.color }}
                        >{selected.severity}</span>
                        <span
                          className="text-[9px] font-semibold px-2 py-0.5 rounded-full border text-muted-foreground"
                        >{selected.status}</span>
                        <span className="text-[9px] font-mono text-muted-foreground">ID-{String(selected.id).padStart(4, "0")}</span>
                      </div>
                      <h3 className="font-bold text-sm leading-tight">{selected.label}</h3>
                      <p className="text-[11px] text-muted-foreground font-mono mt-0.5">{selected.coords}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="size-7 shrink-0" onClick={() => setSelected(null)}>
                    <X className="size-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {/* Metrics */}
                  <div className="md:col-span-2 space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: "Affected Area", val: selected.area, icon: Crosshair },
                        { label: "Detected", val: selected.detected.slice(0, 16), icon: Clock },
                        { label: "Status", val: selected.status, icon: AlertTriangle },
                        { label: "Type", val: selected.type, icon: MapPin },
                      ].map(item => (
                        <div key={item.label} className="rounded-lg border border-border/60 bg-muted/20 px-3 py-2">
                          <div className="flex items-center gap-1 mb-1">
                            <item.icon className="size-2.5 text-muted-foreground" />
                            <p className="text-[9px] text-muted-foreground uppercase tracking-wider">{item.label}</p>
                          </div>
                          <p className="text-[11px] font-mono font-semibold capitalize">{item.val}</p>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-lg border border-border/60 bg-muted/20 px-3 py-2">
                      <div className="flex justify-between text-[10px] mb-1.5">
                        <span className="text-muted-foreground uppercase tracking-wider">AI Confidence</span>
                        <span className="font-mono font-bold" style={{ color: selected.confidence >= 90 ? "#22c55e" : selected.confidence >= 75 ? "#f59e0b" : "#ef4444" }}>{selected.confidence}%</span>
                      </div>
                      <Progress value={selected.confidence} className="h-1.5" />
                    </div>
                  </div>

                  {/* Recommended Actions */}
                  <div className="md:col-span-2">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Recommended Actions</p>
                    <div className="space-y-2">
                      {selected.actions.map((a, i) => (
                        <div key={a} className="flex items-start gap-2.5 rounded-lg border border-border/50 bg-muted/20 px-3 py-2">
                          <span
                            className="size-4 rounded-full text-[9px] font-bold flex items-center justify-center shrink-0 mt-px"
                            style={{ background: selected.color + "22", color: selected.color }}
                          >{i + 1}</span>
                          <span className="text-xs leading-relaxed">{a}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 justify-start pt-5">
                    <Button size="sm" className="text-xs justify-start" style={{ background: selected.color, color: "#fff" }}>
                      <selected.icon className="size-3.5 mr-1.5" /> Deploy Response
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs justify-start">
                      <Radio className="size-3.5 mr-1.5" /> Alert NGO Network
                    </Button>
                    <Button size="sm" variant="ghost" className="text-xs justify-start text-muted-foreground">
                      <Clock className="size-3.5 mr-1.5" /> Generate Report
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
