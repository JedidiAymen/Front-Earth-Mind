import { useState, useEffect } from "react"
import {
  Satellite, Activity, Download, Share2, RefreshCw,
  Wifi, WifiOff, Clock, Globe, ChevronDown, Plus,
  BarChart3, Radio, Zap, Eye, SlidersHorizontal,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"

// ─── Mock data ───────────────────────────────────────────────────────────────
const SATELLITES = [
  {
    id: "SAT-001", name: "Sentinel-2A", status: "Active",
    altitude: "786 km", inclination: "98.6°", period: "100.6 min",
    coverage: "North Tunisia", nextCoverage: "Algeria Coastal Zone",
    lastData: "2 min ago", dataTypes: ["Visual", "NDVI", "Multispectral"],
    orbit: 6,
  },
  {
    id: "SAT-002", name: "Landsat-9", status: "Active",
    altitude: "705 km", inclination: "98.2°", period: "99.0 min",
    coverage: "Kasserine Highlands", nextCoverage: "Central Sahara Region",
    lastData: "7 min ago", dataTypes: ["Visual", "Thermal", "SAR"],
    orbit: 9,
  },
  {
    id: "SAT-003", name: "MODIS-Terra", status: "Passing",
    altitude: "705 km", inclination: "98.2°", period: "99.0 min",
    coverage: "Sfax + Gulf of Gabès", nextCoverage: "Libyan Coast",
    lastData: "Just now", dataTypes: ["Thermal", "Air Quality", "NDVI"],
    orbit: 4,
  },
  {
    id: "SAT-004", name: "EarthMind-SAT-1", status: "Active",
    altitude: "520 km", inclination: "97.5°", period: "95.1 min",
    coverage: "Jendouba Forest Zone", nextCoverage: "Northwest Tunisia",
    lastData: "1 min ago", dataTypes: ["Visual", "SAR", "Thermal"],
    orbit: 7,
  },
  {
    id: "SAT-005", name: "Copernicus-S5P", status: "Active",
    altitude: "824 km", inclination: "98.7°", period: "101.2 min",
    coverage: "Mediterranean Basin", nextCoverage: "Tunisian Coastline",
    lastData: "4 min ago", dataTypes: ["Air Quality", "NO₂", "CO"],
    orbit: 5,
  },
  {
    id: "SAT-006", name: "VIIRS-NPP", status: "Offline",
    altitude: "824 km", inclination: "98.7°", period: "101.4 min",
    coverage: "Atlantic Zone", nextCoverage: "—",
    lastData: "47 min ago", dataTypes: ["Thermal", "Visual"],
    orbit: 8,
  },
]

const SAT_PASSES = [
  { name: "Sentinel-2A", region: "North Tunisia", eta: "in 8 min", coverage: "~11,400 km²" },
  { name: "EarthMind-SAT-1", region: "Kroumirie Forest Grid C", eta: "in 23 min", coverage: "~3,800 km²" },
  { name: "Landsat-9", region: "Southern Tunisia + Djerba", eta: "in 41 min", coverage: "~8,200 km²" },
]

const DATA_PIPELINE = [
  { source: "Sentinel-2A", type: "Multispectral", lastReceived: "2 min ago", records: "47,382", status: "Live", latency: "1.2s" },
  { source: "Landsat-9", type: "Thermal + Visual", lastReceived: "7 min ago", records: "23,104", status: "Live", latency: "0.8s" },
  { source: "MODIS-Terra", type: "NDVI + Fire", lastReceived: "Just now", records: "89,441", status: "Live", latency: "2.1s" },
  { source: "EarthMind-SAT-1", type: "SAR Imagery", lastReceived: "1 min ago", records: "12,873", status: "Live", latency: "0.4s" },
  { source: "Weather API (ECMWF)", type: "Meteorological", lastReceived: "5 min ago", records: "8,200", status: "Live", latency: "3.8s" },
  { source: "Ground Sensor Network", type: "IoT Telemetry", lastReceived: "30 sec ago", records: "124,700", status: "Live", latency: "0.2s" },
  { source: "Citizen Reports API", type: "Field Reports", lastReceived: "4 min ago", records: "47", status: "Delayed", latency: "6.4s" },
  { source: "Copernicus-S5P", type: "Air Quality", lastReceived: "4 min ago", records: "31,208", status: "Live", latency: "1.7s" },
]

const SENSOR_TYPES = [
  { label: "Air Quality", count: 214, color: "oklch(0.65 0.15 230)" },
  { label: "Soil Moisture", count: 138, color: "oklch(0.6731 0.1624 144.2083)" },
  { label: "Water Quality", count: 96, color: "oklch(0.55 0.13 220)" },
  { label: "Temp/Humidity", count: 287, color: "oklch(0.75 0.15 80)" },
]

const IMAGE_TYPES = [
  { id: "visual", label: "Visual" },
  { id: "infrared", label: "Infrared" },
  { id: "sar", label: "SAR" },
  { id: "ndvi", label: "NDVI" },
]

const IMAGE_GRADIENTS: Record<string, string> = {
  visual: `
    radial-gradient(ellipse at 30% 60%, oklch(0.35 0.08 200) 0%, transparent 40%),
    radial-gradient(ellipse at 70% 30%, oklch(0.45 0.09 144) 0%, transparent 35%),
    radial-gradient(ellipse at 55% 75%, oklch(0.30 0.05 80) 0%, transparent 30%),
    linear-gradient(135deg, oklch(0.28 0.06 200) 0%, oklch(0.38 0.08 144) 50%, oklch(0.32 0.05 80) 100%)
  `,
  infrared: `
    radial-gradient(ellipse at 40% 50%, oklch(0.5 0.19 26) 0%, transparent 40%),
    radial-gradient(ellipse at 70% 20%, oklch(0.4 0.17 26) 0%, transparent 30%),
    radial-gradient(ellipse at 20% 80%, oklch(0.35 0.15 26) 0%, transparent 35%),
    oklch(0.15 0.03 20)
  `,
  sar: `
    repeating-linear-gradient(45deg, oklch(0.25 0.01 0) 0px, oklch(0.28 0.01 0) 2px, oklch(0.22 0.01 0) 2px, oklch(0.22 0.01 0) 4px),
    radial-gradient(ellipse at 50% 50%, oklch(0.35 0.01 0) 0%, oklch(0.18 0.01 0) 70%)
  `,
  ndvi: `
    radial-gradient(ellipse at 30% 60%, oklch(0.6 0.18 144) 0%, transparent 45%),
    radial-gradient(ellipse at 75% 35%, oklch(0.5 0.15 144) 0%, transparent 40%),
    radial-gradient(ellipse at 50% 80%, oklch(0.4 0.12 80) 0%, transparent 35%),
    oklch(0.25 0.08 144)
  `,
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function LiveDot() {
  return (
    <span className="flex items-center gap-1.5">
      <span
        className="size-2 rounded-full bg-primary animate-blink-live"
        style={{ boxShadow: "0 0 5px oklch(0.6731 0.1624 144.2083)" }}
      />
      <span className="text-[10px] font-mono font-semibold text-primary">LIVE</span>
    </span>
  )
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    Active: { bg: "oklch(0.6731 0.1624 144.2083 / 0.15)", color: "oklch(0.6731 0.1624 144.2083)" },
    Passing: { bg: "oklch(0.75 0.15 80 / 0.15)", color: "oklch(0.75 0.15 80)" },
    Offline: { bg: "oklch(0.5 0 0 / 0.15)", color: "oklch(0.6 0 0)" },
    Live: { bg: "oklch(0.6731 0.1624 144.2083 / 0.12)", color: "oklch(0.6731 0.1624 144.2083)" },
    Delayed: { bg: "oklch(0.75 0.15 80 / 0.15)", color: "oklch(0.75 0.15 80)" },
  }
  const s = map[status] || map.Offline
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
      style={{ background: s.bg, color: s.color }}
    >
      <span className={`size-1.5 rounded-full ${status === "Active" || status === "Live" ? "animate-blink-live" : ""}`} style={{ background: s.color }} />
      {status}
    </span>
  )
}

function LatencyBadge({ latency }: { latency: string }) {
  const ms = parseFloat(latency)
  const color = ms < 2 ? "oklch(0.6731 0.1624 144.2083)" : ms < 5 ? "oklch(0.75 0.15 80)" : "#ef4444"
  return (
    <span className="font-mono text-[11px] px-1.5 py-0.5 rounded" style={{ background: color + "22", color }}>
      {latency}
    </span>
  )
}

function OrbitViz({ active, period }: { active: boolean; period: number }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: 44, height: 44 }}>
      <div
        className="absolute rounded-full border"
        style={{ width: 40, height: 40, borderColor: active ? "oklch(0.6731 0.1624 144.2083 / 0.4)" : "oklch(0.5 0 0 / 0.3)" }}
      />
      <div
        className="absolute size-2 rounded-full"
        style={{
          background: active ? "oklch(0.6731 0.1624 144.2083)" : "oklch(0.5 0 0)",
          animation: active ? `orbit-sm ${period / 15}s linear infinite` : "none",
          boxShadow: active ? "0 0 5px oklch(0.6731 0.1624 144.2083)" : "none",
          transformOrigin: "center",
          top: "50%", left: "50%",
          marginTop: -4, marginLeft: -4,
        }}
      />
      <div className="size-2 rounded-full" style={{ background: active ? "oklch(0.6731 0.1624 144.2083 / 0.3)" : "oklch(0.3 0 0)" }} />
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function SatellitePage() {
  const [imageType, setImageType] = useState("visual")
  const [region, setRegion] = useState("jendouba")
  const [beforeAfter, setBeforeAfter] = useState(false)
  const [overlayDeforestation, setOverlayDeforestation] = useState(false)
  const [overlayFire, setOverlayFire] = useState(false)
  const [overlayFlood, setOverlayFlood] = useState(false)
  const [pipeline, setPipeline] = useState(DATA_PIPELINE)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    const interval = setInterval(() => {
      setPipeline(prev => prev.map((row) => {
        if (row.status === "Offline") return row
        const delta = Math.floor(Math.random() * 500 + 100)
        return { ...row, records: (parseInt(row.records.replace(",", "")) + delta).toLocaleString() }
      }))
    }, 12000)
    return () => clearInterval(interval)
  }, [])

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  const totalSensors = SENSOR_TYPES.reduce((a, b) => a + b.count, 0)

  return (
    <div className="p-6 space-y-6">
      {/* Toast */}
      {toast && (
        <div
          className="fixed top-20 right-6 z-50 px-4 py-3 rounded-xl shadow-xl text-sm font-medium animate-fade-in-up"
          style={{ background: "oklch(0.6731 0.1624 144.2083)", color: "var(--primary-foreground)" }}
        >
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="size-11 rounded-xl bg-primary/15 flex items-center justify-center">
            <Satellite className="size-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Satellite Intelligence Network</h1>
            <p className="text-sm text-muted-foreground">Real-time orbital monitoring — Tunisia region focus</p>
          </div>
        </div>
        <Button variant="outline" size="sm" className="gap-2" onClick={() => showToast("Refreshing satellite data...")}>
          <RefreshCw className="size-3.5" />
          Refresh
        </Button>
      </div>

      {/* Global coverage status bar */}
      <div className="rounded-xl bg-card ring-1 ring-border/50 px-5 py-3 flex flex-wrap items-center gap-6">
        {[
          { icon: Satellite, label: "Active Satellites", value: "5", color: "oklch(0.6731 0.1624 144.2083)" },
          { icon: Globe, label: "Tunisia Coverage", value: "89%", color: "oklch(0.65 0.15 230)" },
          { icon: Clock, label: "Next Pass", value: "N. Tunisia in 8 min", color: "oklch(0.75 0.15 80)" },
          { icon: Activity, label: "Data Lag", value: "< 4 min", color: "oklch(0.6731 0.1624 144.2083)" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg flex items-center justify-center" style={{ background: item.color + "22" }}>
              <item.icon className="size-4" style={{ color: item.color }} />
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground">{item.label}</p>
              <p className="text-sm font-bold">{item.value}</p>
            </div>
          </div>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <LiveDot />
        </div>
      </div>

      {/* Satellite Fleet Grid */}
      <div>
        <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Radio className="size-4 text-primary" />
          Satellite Fleet
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SATELLITES.map(sat => (
            <Card key={sat.id} className="hover:ring-primary/30 transition-all duration-200">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <OrbitViz active={sat.status !== "Offline"} period={sat.orbit} />
                    <div>
                      <CardTitle className="text-sm">{sat.name}</CardTitle>
                      <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{sat.id}</p>
                    </div>
                  </div>
                  <StatusBadge status={sat.status} />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: "Alt", value: sat.altitude },
                    { label: "Incl.", value: sat.inclination },
                    { label: "Period", value: sat.period },
                  ].map(item => (
                    <div key={item.label} className="rounded-lg bg-muted/50 px-2 py-1.5">
                      <p className="text-[9px] text-muted-foreground">{item.label}</p>
                      <p className="text-xs font-mono font-semibold">{item.value}</p>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Current:</span>
                    <span className="font-medium">{sat.coverage}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Next:</span>
                    <span className="font-medium">{sat.nextCoverage}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Last data:</span>
                    <span className="font-mono text-[11px]">{sat.lastData}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {sat.dataTypes.map(dt => (
                    <span
                      key={dt}
                      className="text-[10px] px-2 py-0.5 rounded-full"
                      style={{ background: "oklch(0.6731 0.1624 144.2083 / 0.1)", color: "oklch(0.6731 0.1624 144.2083)" }}
                    >
                      {dt}
                    </span>
                  ))}
                </div>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="w-full text-xs gap-2" disabled={sat.status === "Offline"}>
                      <Eye className="size-3" />
                      View Latest Imagery
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>{sat.name} — Latest Imagery</DialogTitle>
                    </DialogHeader>
                    <div className="rounded-xl h-52 relative overflow-hidden" style={{ background: IMAGE_GRADIENTS.visual }}>
                      <div className="absolute top-2 left-2">
                        <Badge className="text-[10px] bg-black/60 text-white border-0">{sat.lastData}</Badge>
                      </div>
                      <div className="absolute bottom-2 right-2">
                        <Badge className="text-[10px] bg-black/60 text-white border-0 font-mono">{sat.coverage}</Badge>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-2">
                      <Button size="sm" variant="outline" className="flex-1 gap-1.5 text-xs" onClick={() => showToast("Preparing download...")}>
                        <Download className="size-3" /> Download
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 gap-1.5 text-xs" onClick={() => showToast("Sharing link copied!")}>
                        <Share2 className="size-3" /> Share
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Imagery Viewer */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Eye className="size-4 text-primary" />
                Satellite Imagery Viewer
              </CardTitle>
              <CardDescription>Interactive multi-spectral analysis</CardDescription>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger className="h-8 text-xs w-44"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Jendouba Forest", "Tabarka Reserve", "Gabès Gulf", "Bizerte Bay", "Medjerda Valley", "Kasserine Highlands", "Djerba Island"].map(r => (
                    <SelectItem key={r} value={r.toLowerCase().replace(/ /g, "-")}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex rounded-lg overflow-hidden ring-1 ring-border">
                {IMAGE_TYPES.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setImageType(t.id)}
                    className="px-3 py-1.5 text-xs font-medium transition-colors"
                    style={{
                      background: imageType === t.id ? "oklch(0.6731 0.1624 144.2083)" : "transparent",
                      color: imageType === t.id ? "var(--primary-foreground)" : "var(--muted-foreground)",
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="text-xs gap-1.5"
                onClick={() => setBeforeAfter(b => !b)}
              >
                <SlidersHorizontal className="size-3" />
                {beforeAfter ? "Current" : "Before/After"}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            className="relative rounded-xl overflow-hidden transition-all duration-700"
            style={{ height: 320, background: beforeAfter ? IMAGE_GRADIENTS.sar : IMAGE_GRADIENTS[imageType] }}
          >
            {imageType === "sar" && (
              <div className="absolute inset-0 opacity-30" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.5'/%3E%3C/svg%3E")`,
              }} />
            )}
            {overlayFire && (
              <div className="absolute" style={{ top: "28%", left: "38%" }}>
                <div className="size-4 rounded-full bg-red-500 animate-pulse-ring opacity-80" />
              </div>
            )}
            {overlayDeforestation && (
              <>
                <div className="absolute rounded-xl border-2 border-amber-500/60" style={{ top: "40%", left: "25%", width: 60, height: 40 }} />
                <div className="absolute rounded-xl border-2 border-amber-500/60" style={{ top: "55%", left: "60%", width: 45, height: 30 }} />
              </>
            )}
            {overlayFlood && (
              <div className="absolute rounded-full" style={{ top: "65%", left: "45%", width: 80, height: 40, background: "oklch(0.65 0.15 230 / 0.4)", border: "2px solid oklch(0.65 0.15 230 / 0.6)" }} />
            )}

            <div className="absolute top-3 left-3">
              <Badge className="text-[10px] bg-black/60 text-white border-0 backdrop-blur-sm font-mono">
                {imageType.toUpperCase()} · {region.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
              </Badge>
            </div>
            {beforeAfter && (
              <div className="absolute inset-0 flex">
                <div className="w-1/2 border-r-2 border-white/30 flex items-end pb-2 pl-2">
                  <span className="text-xs text-white/70 bg-black/40 px-2 py-0.5 rounded">Before (90 days ago)</span>
                </div>
                <div className="w-1/2 flex items-end justify-end pb-2 pr-2">
                  <span className="text-xs text-white/70 bg-black/40 px-2 py-0.5 rounded">Current</span>
                </div>
              </div>
            )}
            <div className="absolute top-3 right-3 flex items-center gap-1.5">
              <div className="size-1.5 rounded-full bg-primary animate-blink-live" />
              <span className="text-[10px] text-primary font-mono font-semibold bg-black/40 px-1.5 py-0.5 rounded">LIVE</span>
            </div>

            <div className="absolute bottom-3 left-3 right-3">
              <input type="range" min={0} max={90} defaultValue={90} className="w-full h-1 accent-green-500 cursor-pointer" />
              <div className="flex justify-between text-[9px] text-white/50 mt-1">
                <span>90 days ago</span>
                <span>Today</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <p className="text-xs font-semibold text-muted-foreground mr-2 self-center">Overlays:</p>
            {[
              { label: "Deforestation", value: overlayDeforestation, set: setOverlayDeforestation, color: "#a16207" },
              { label: "Fire Hotspots", value: overlayFire, set: setOverlayFire, color: "#ef4444" },
              { label: "Flood Mapping", value: overlayFlood, set: setOverlayFlood, color: "oklch(0.65 0.15 230)" },
            ].map(o => (
              <div key={o.label} className="flex items-center gap-2">
                <Switch checked={o.value} onCheckedChange={o.set} size="sm" />
                <Label className="text-xs cursor-pointer" style={{ color: o.value ? o.color : "var(--muted-foreground)" }}>
                  {o.label}
                </Label>
              </div>
            ))}
            <div className="ml-auto flex gap-2">
              <Button size="sm" variant="outline" className="text-xs gap-1.5" onClick={() => showToast("Preparing download...")}>
                <Download className="size-3" /> Download
              </Button>
              <Button size="sm" variant="outline" className="text-xs gap-1.5" onClick={() => showToast("Sharing link copied!")}>
                <Share2 className="size-3" /> Share
              </Button>
              <Button size="sm" className="text-xs gap-1.5 bg-primary text-primary-foreground" onClick={() => showToast("AI analysis queued...")}>
                <Zap className="size-3" /> Analyze with AI
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Satellite passes + Data pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="size-4 text-primary" />
              Upcoming Satellite Passes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {SAT_PASSES.map((pass, i) => (
              <div key={i} className="rounded-xl p-3 bg-muted/40 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">{pass.name}</span>
                  <Badge className="text-[10px]" style={{ background: "oklch(0.75 0.15 80 / 0.15)", color: "oklch(0.75 0.15 80)", border: "none" }}>
                    {pass.eta}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{pass.region}</p>
                <p className="text-[10px] font-mono text-muted-foreground">Coverage: {pass.coverage}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="size-4 text-primary" />
              Live Data Ingestion
              <LiveDot />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Source</TableHead>
                  <TableHead className="text-xs">Type</TableHead>
                  <TableHead className="text-xs">Last Received</TableHead>
                  <TableHead className="text-xs text-right">Records/hr</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="text-xs">Latency</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pipeline.map((row, i) => (
                  <TableRow key={i}>
                    <TableCell className="text-xs font-medium py-2">{row.source}</TableCell>
                    <TableCell className="text-xs text-muted-foreground py-2">{row.type}</TableCell>
                    <TableCell className="text-xs font-mono py-2">{row.lastReceived}</TableCell>
                    <TableCell className="text-xs font-mono text-right py-2">{row.records}</TableCell>
                    <TableCell className="py-2"><StatusBadge status={row.status} /></TableCell>
                    <TableCell className="py-2"><LatencyBadge latency={row.latency} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Ground Sensor Network */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Wifi className="size-4 text-primary" />
              IoT Sensor Grid
            </CardTitle>
            <CardDescription>735 sensors active across Tunisia</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {SENSOR_TYPES.map((sensor) => (
              <div key={sensor.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">{sensor.label}</span>
                  <span className="font-mono font-semibold" style={{ color: sensor.color }}>{sensor.count.toLocaleString()} sensors</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${(sensor.count / totalSensors) * 100}%`, background: sensor.color }}
                  />
                </div>
              </div>
            ))}

            <Separator />
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">Total Active</span>
              <span className="font-mono font-bold text-primary">{totalSensors.toLocaleString()}</span>
            </div>

            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="w-full text-xs gap-2 mt-2">
                  <Plus className="size-3" /> Add Sensor Node
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Register New Sensor Node</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs mb-1 block">Sensor ID</Label>
                    <Input placeholder="e.g. SEN-0284-AQ" className="text-sm" />
                  </div>
                  <div>
                    <Label className="text-xs mb-1 block">Type</Label>
                    <Select>
                      <SelectTrigger className="text-sm"><SelectValue placeholder="Select type..." /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="air">Air Quality</SelectItem>
                        <SelectItem value="soil">Soil Moisture</SelectItem>
                        <SelectItem value="water">Water Quality</SelectItem>
                        <SelectItem value="temp">Temperature/Humidity</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs mb-1 block">GPS Coordinates</Label>
                    <Input placeholder="36.5012, 8.7824" className="text-sm font-mono" />
                  </div>
                  <div>
                    <Label className="text-xs mb-1 block">Region</Label>
                    <Select>
                      <SelectTrigger className="text-sm"><SelectValue placeholder="Select region..." /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="jendouba">Jendouba Forest Zone</SelectItem>
                        <SelectItem value="gabes">Gabès Gulf</SelectItem>
                        <SelectItem value="bizerte">Bizerte Bay</SelectItem>
                        <SelectItem value="kasserine">Kasserine Highlands</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="w-full bg-primary text-primary-foreground text-sm" onClick={() => showToast("Sensor registered successfully!")}>
                    Register Sensor
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        {/* Sensor map */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Globe className="size-4 text-primary" />
              Sensor Density Map
            </CardTitle>
            <CardDescription>Cluster view by Tunisian region</CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className="relative rounded-xl overflow-hidden"
              style={{
                height: 260,
                background: `
                  radial-gradient(ellipse at 45% 40%, oklch(0.28 0.05 160) 0%, transparent 45%),
                  radial-gradient(ellipse at 55% 65%, oklch(0.25 0.04 200) 0%, transparent 40%),
                  oklch(0.20 0.03 150)
                `,
              }}
            >
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: `
                    repeating-linear-gradient(0deg, oklch(0.9 0 0) 0px, oklch(0.9 0 0) 1px, transparent 1px, transparent 40px),
                    repeating-linear-gradient(90deg, oklch(0.9 0 0) 0px, oklch(0.9 0 0) 1px, transparent 1px, transparent 40px)
                  `,
                }}
              />
              <span className="absolute top-2 left-3 text-[9px] text-white/25 font-mono">Mediterranean Sea</span>
              <span className="absolute bottom-2 right-3 text-[9px] text-white/25 font-mono">Sahara</span>
              {[
                { top: "28%", left: "30%", size: 26, label: "Jendouba\n138" },
                { top: "35%", left: "55%", size: 22, label: "Tunis\n214" },
                { top: "55%", left: "60%", size: 18, label: "Sfax\n96" },
                { top: "42%", left: "35%", size: 16, label: "Beja\n89" },
                { top: "65%", left: "40%", size: 14, label: "Kasserine\n73" },
                { top: "72%", left: "58%", size: 12, label: "Gabès\n125" },
              ].map((cluster, i) => (
                <div
                  key={i}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1"
                  style={{ top: cluster.top, left: cluster.left }}
                >
                  <div
                    className="rounded-full flex items-center justify-center animate-pulse"
                    style={{
                      width: cluster.size, height: cluster.size,
                      background: "oklch(0.6731 0.1624 144.2083 / 0.4)",
                      border: "2px solid oklch(0.6731 0.1624 144.2083 / 0.6)",
                    }}
                  >
                    <div className="rounded-full" style={{ width: cluster.size * 0.4, height: cluster.size * 0.4, background: "oklch(0.6731 0.1624 144.2083)" }} />
                  </div>
                  <p className="text-[8px] text-white/60 text-center leading-tight whitespace-pre-line">{cluster.label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
