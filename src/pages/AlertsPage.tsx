import { useState, useEffect, useRef } from "react"
import { Flame, Wind, TreePine, Waves, AlertTriangle, Clock, MapPin, Users, CheckCircle, Bell, Filter, Download, Search, X, ChevronRight } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"

// ── Mock Data ──────────────────────────────────────────────────────────────────

type Alert = {
  id: number
  severity: "Critical" | "Warning" | "Info"
  title: string
  description: string
  region: string
  type: string
  icon: any
  color: string
  timestamp: string
  coords: string
  team: string
  acknowledged: boolean
  dispatched: boolean
  isNew?: boolean
  timeline?: { time: string; event: string }[]
}

const INITIAL_ALERTS: Alert[] = [
  {
    id: 1, severity: "Critical", title: "Active Wildfire — Kroumirie Forest, Jendouba",
    description: "Thermal satellite scan confirmed active fire spreading over 38 km² northeast of Aïn Draham. Wind at 22 km/h accelerating spread toward protected cork oak stands.",
    region: "Jendouba", type: "Wildfire", icon: Flame, color: "#ef4444", timestamp: "2 min ago",
    coords: "36.5012, 8.7824", team: "Jendouba Forest Response Team", acknowledged: false, dispatched: false,
    timeline: [
      { time: "14:32 UTC", event: "Satellite thermal detection triggered" },
      { time: "14:33 UTC", event: "AI confidence threshold reached (96%)" },
      { time: "14:35 UTC", event: "Alert transmitted to coordinators" },
    ],
  },
  {
    id: 2, severity: "Critical", title: "Chemical Discharge — Gabès Gulf",
    description: "Phosphate processing effluent detected by water-quality sensors. AQI across 112 km² of coastal zone exceeds safe thresholds. Marine ecosystem at risk.",
    region: "Gabès", type: "Pollution", icon: Wind, color: "#ef4444", timestamp: "18 min ago",
    coords: "33.8836, 9.8771", team: "Gabès Environmental Unit", acknowledged: false, dispatched: false,
    timeline: [
      { time: "14:15 UTC", event: "Sensor network alert triggered" },
      { time: "14:17 UTC", event: "Satellite cross-reference confirmed" },
    ],
  },
  {
    id: 3, severity: "Critical", title: "Illegal Logging — Tabarka Cork Oak Reserve",
    description: "Coordinated clearing detected across 24 km² in 4 distinct sites within the protected reserve. Night-time activity pattern suggests an organised operation.",
    region: "Tabarka", type: "Deforestation", icon: TreePine, color: "#ef4444", timestamp: "45 min ago",
    coords: "36.9541, 8.7589", team: "Tabarka Park Rangers", acknowledged: true, dispatched: false,
    timeline: [
      { time: "13:45 UTC", event: "NDVI anomaly flagged" },
      { time: "13:52 UTC", event: "SAR imagery confirmed clearing" },
      { time: "14:10 UTC", event: "Alert acknowledged by coordinator" },
    ],
  },
  {
    id: 4, severity: "Warning", title: "Air Quality Threshold Exceeded — Greater Tunis",
    description: "PM2.5 concentration at 142 μg/m³, exceeding WHO guidelines 5.7×. Affecting an urban population of 2.8 M. Industrial emissions compound traffic pollution.",
    region: "Tunis", type: "Pollution", icon: Wind, color: "#f97316", timestamp: "1 hr ago",
    coords: "36.8190, 10.1658", team: "Tunis Air Quality Monitor", acknowledged: false, dispatched: false,
    timeline: [{ time: "13:00 UTC", event: "AQI sensor alert triggered" }],
  },
  {
    id: 5, severity: "Warning", title: "Flash Flood Risk — Medjerda Valley",
    description: "Upstream water levels 1.8 m above seasonal norm. AI forecasts 82% flood probability for downstream communities within 48 h. Evacuation pre-assessment underway.",
    region: "Medjerda", type: "Flooding", icon: Waves, color: "#f97316", timestamp: "1.5 hr ago",
    coords: "36.9021, 9.9712", team: "Medjerda Flood Response", acknowledged: true, dispatched: true,
    timeline: [
      { time: "12:30 UTC", event: "Hydrological sensor alert" },
      { time: "12:45 UTC", event: "AI forecast: 82% flood probability" },
      { time: "13:00 UTC", event: "Alert escalated to coordinator" },
    ],
  },
  {
    id: 6, severity: "Warning", title: "NDVI Drop — Kasserine Highlands",
    description: "Vegetation index fell 28% over 10 days across 52 km². Indicates early-stage desertification or illegal overgrazing in the protected watershed area.",
    region: "Kasserine", type: "Deforestation", icon: TreePine, color: "#f97316", timestamp: "2 hr ago",
    coords: "35.1676, 8.8293", team: "Kasserine Surveillance Network", acknowledged: false, dispatched: false,
    timeline: [{ time: "12:00 UTC", event: "NDVI comparison flagged" }],
  },
  {
    id: 7, severity: "Warning", title: "Fuel Oil Spill — Bizerte Bay",
    description: "Hydrocarbon slick of approx. 4.2 km² detected off Bizerte port. Sea surface temperature anomaly confirms active discharge. Fishing grounds threatened.",
    region: "Bizerte", type: "Pollution", icon: Wind, color: "#f97316", timestamp: "3 hr ago",
    coords: "37.2747, 9.8739", team: "Bizerte Maritime Unit", acknowledged: true, dispatched: false,
    timeline: [{ time: "11:00 UTC", event: "SST satellite reading flagged" }],
  },
  {
    id: 8, severity: "Info", title: "Controlled Burn Cleared — Cap Bon Peninsula",
    description: "Previously active controlled-burn zone in Cap Bon fully contained. 18-day suppression effort successful. Affected area: 340 km². Replanting scheduled.",
    region: "Cap Bon", type: "Wildfire", icon: CheckCircle, color: "#3b82f6", timestamp: "4 hr ago",
    coords: "36.7833, 11.0833", team: "Cap Bon Emergency", acknowledged: true, dispatched: false,
    timeline: [{ time: "10:15 UTC", event: "Containment confirmed by field team" }],
  },
  {
    id: 9, severity: "Info", title: "Satellite Pass Completed — Tunisia Grid",
    description: "Sentinel-2A pass over Tunisia completed. 11,400 km² of northern Tunisia scanned. 2 new NDVI anomalies flagged for review.",
    region: "Tunisia", type: "Data", icon: AlertTriangle, color: "#3b82f6", timestamp: "5 hr ago",
    coords: "33.8869, 9.5375", team: "Tunisia Monitoring Hub", acknowledged: true, dispatched: false,
    timeline: [{ time: "09:00 UTC", event: "Satellite pass completed" }],
  },
  {
    id: 10, severity: "Info", title: "Volunteer Team Deployed — Jebel Chambi",
    description: "8 field volunteers successfully deployed in the Jebel Chambi National Park deforestation monitoring zone near Kasserine.",
    region: "Kasserine", type: "Operations", icon: Users, color: "#3b82f6", timestamp: "6 hr ago",
    coords: "35.2067, 8.6822", team: "Jebel Chambi Volunteer Unit", acknowledged: true, dispatched: true,
    timeline: [{ time: "08:00 UTC", event: "Team deployment confirmed" }],
  },
]

const NEW_ALERTS_POOL: Omit<Alert, "id" | "acknowledged" | "dispatched">[] = [
  {
    severity: "Critical", title: "New Fire Hotspot — Ain Draham, Jendouba",
    description: "Peat-layer fire spreading in high-carbon cork oak zone. Immediate response required.",
    region: "Jendouba", type: "Wildfire", icon: Flame, color: "#ef4444", timestamp: "Just now",
    coords: "36.7781, 8.6956", team: "Jendouba Forest Response Team", timeline: [],
  },
  {
    severity: "Warning", title: "Expanding Smoke Plume — Kroumirie",
    description: "Wildfire smoke plume now affecting 180 km² downwind. Communities in Beja at risk.",
    region: "Jendouba", type: "Pollution", icon: Wind, color: "#f97316", timestamp: "Just now",
    coords: "36.7324, 9.1892", team: "Tunis Air Quality Monitor", timeline: [],
  },
  {
    severity: "Info", title: "Drone Survey Completed — Ichkeul National Park",
    description: "Drone documentation of Ichkeul wetland area completed. 280 images captured. Waterbird counts recorded.",
    region: "Bizerte", type: "Operations", icon: CheckCircle, color: "#3b82f6", timestamp: "Just now",
    coords: "37.1693, 9.6667", team: "Bizerte Maritime Unit", timeline: [],
  },
]

const MOCK_TEAMS = [
  "Jendouba Forest Response Team", "Gabès Environmental Unit", "Tabarka Park Rangers",
  "Tunis Air Quality Monitor", "Medjerda Flood Response", "Kasserine Surveillance Network",
  "Bizerte Maritime Unit",
]
const MOCK_ASSETS = ["Drone Alpha", "Drone Beta", "Field Team Bravo", "Field Team Charlie", "Emergency Vehicle 3", "Maritime Unit 7"]

// ── Component ──────────────────────────────────────────────────────────────────

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>(INITIAL_ALERTS)
  const [activeTab, setActiveTab] = useState("all")
  const [search, setSearch] = useState("")
  const [regionFilter, setRegionFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [toast, setToast] = useState<string | null>(null)
  const [selectedAssets, setSelectedAssets] = useState<string[]>([])
  const alertIdRef = useRef(200)
  const poolRef = useRef(0)

  useEffect(() => {
    const interval = setInterval(() => {
      const pool = NEW_ALERTS_POOL[poolRef.current % NEW_ALERTS_POOL.length]
      poolRef.current++
      alertIdRef.current++
      setAlerts(prev => [{ ...pool, id: alertIdRef.current, acknowledged: false, dispatched: false, isNew: true }, ...prev])
    }, 8000)
    return () => clearInterval(interval)
  }, [])

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const acknowledge = (id: number) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a))
    showToast("Alert acknowledged ✓")
  }

  const dispatch = (id: number) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, dispatched: true, acknowledged: true } : a))
    showToast("Team dispatched successfully ✓")
  }

  const filtered = alerts.filter(a => {
    if (activeTab === "critical" && a.severity !== "Critical") return false
    if (activeTab === "warning" && a.severity !== "Warning") return false
    if (activeTab === "info" && a.severity !== "Info") return false
    if (activeTab === "resolved" && !a.dispatched) return false
    if (search && !a.title.toLowerCase().includes(search.toLowerCase())) return false
    if (regionFilter !== "all" && !a.region.toLowerCase().includes(regionFilter.toLowerCase())) return false
    if (typeFilter !== "all" && a.type !== typeFilter) return false
    return true
  })

  const counts = {
    total: alerts.length,
    critical: alerts.filter(a => a.severity === "Critical").length,
    warning: alerts.filter(a => a.severity === "Warning").length,
    info: alerts.filter(a => a.severity === "Info").length,
    resolved: alerts.filter(a => a.dispatched).length,
  }

  const severityBar = (s: string) =>
    s === "Critical" ? "#ef4444" : s === "Warning" ? "oklch(0.75 0.15 80)" : "oklch(0.65 0.15 230)"

  return (
    <div className="p-6 space-y-4">

      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg shadow-xl text-sm font-medium animate-fade-in-up">
          <CheckCircle className="size-4" /> {toast}
        </div>
      )}

      {/* Summary Bar */}
      <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-card ring-1 ring-foreground/10">
        {[
          { label: "Total", val: counts.total, color: "text-foreground" },
          { label: "Critical", val: counts.critical, color: "text-destructive" },
          { label: "Warning", val: counts.warning, color: "text-amber-500" },
          { label: "Info", val: counts.info, color: "text-blue-400" },
          { label: "Resolved", val: counts.resolved, color: "text-primary" },
        ].map(s => (
          <div key={s.label} className="flex items-center gap-2">
            <span className={`text-xl font-bold font-sans ${s.color}`}>{s.val}</span>
            <span className="text-xs text-muted-foreground">{s.label}</span>
            <Separator orientation="vertical" className="h-5 last:hidden" />
          </div>
        ))}
        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={() => showToast("Preparing export...")}>
            <Download className="size-3.5" /> Export
          </Button>
          <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={() => showToast("Threshold editor opened")}>
            <Filter className="size-3.5" /> Thresholds
          </Button>
        </div>
      </div>

      {/* Tabs + Filters */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex flex-wrap items-center gap-3">
          <TabsList className="h-8">
            <TabsTrigger value="all" className="text-xs h-6 px-3">All ({counts.total})</TabsTrigger>
            <TabsTrigger value="critical" className="text-xs h-6 px-3">
              <span className="text-destructive">Critical ({counts.critical})</span>
            </TabsTrigger>
            <TabsTrigger value="warning" className="text-xs h-6 px-3">Warning ({counts.warning})</TabsTrigger>
            <TabsTrigger value="info" className="text-xs h-6 px-3">Info ({counts.info})</TabsTrigger>
            <TabsTrigger value="resolved" className="text-xs h-6 px-3">Resolved ({counts.resolved})</TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2 ml-auto">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
              <Input className="h-8 w-48 pl-7 text-xs" placeholder="Search alerts..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={regionFilter} onValueChange={setRegionFilter}>
              <SelectTrigger className="h-8 w-36 text-xs"><SelectValue placeholder="Region" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Regions</SelectItem>
                <SelectItem value="jendouba">Jendouba</SelectItem>
                <SelectItem value="tunis">Tunis</SelectItem>
                <SelectItem value="sfax">Sfax</SelectItem>
                <SelectItem value="gabes">Gabès</SelectItem>
                <SelectItem value="bizerte">Bizerte</SelectItem>
                <SelectItem value="kasserine">Kasserine</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="h-8 w-36 text-xs"><SelectValue placeholder="Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Wildfire">Wildfire</SelectItem>
                <SelectItem value="Pollution">Pollution</SelectItem>
                <SelectItem value="Deforestation">Deforestation</SelectItem>
                <SelectItem value="Flooding">Flooding</SelectItem>
              </SelectContent>
            </Select>
            {(search || regionFilter !== "all" || typeFilter !== "all") && (
              <Button size="sm" variant="ghost" className="h-8 text-xs gap-1" onClick={() => { setSearch(""); setRegionFilter("all"); setTypeFilter("all") }}>
                <X className="size-3.5" /> Clear
              </Button>
            )}
          </div>
        </div>

        {/* Alerts List */}
        <TabsContent value={activeTab} className="mt-4">
          <div className="space-y-2">
            {filtered.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <Bell className="size-8 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No alerts match your filters</p>
              </div>
            )}
            {filtered.map((alert) => (
              <Card
                key={alert.id}
                className={`relative overflow-hidden transition-all ${alert.acknowledged ? "opacity-70" : ""} ${alert.isNew ? "animate-fade-in-up" : ""}`}
              >
                <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl" style={{ background: severityBar(alert.severity) }} />

                <CardContent className="pl-5 pr-4 py-3">
                  <div className="flex items-start gap-3">
                    <div className="size-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5" style={{ background: alert.color + "22" }}>
                      <alert.icon className="size-4" style={{ color: alert.color }} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-[10px] font-semibold px-2 py-px rounded-full" style={{ background: alert.color + "22", color: alert.color }}>
                          {alert.severity}
                        </span>
                        <Badge variant="outline" className="text-[10px] h-4 px-1.5">{alert.region}</Badge>
                        <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{alert.type}</Badge>
                        {alert.acknowledged && <Badge className="text-[10px] h-4 px-1.5 bg-primary/20 text-primary border-0">Acknowledged</Badge>}
                        {alert.dispatched && <Badge className="text-[10px] h-4 px-1.5 bg-primary/20 text-primary border-0">Dispatched</Badge>}
                      </div>

                      <p className="text-sm font-semibold leading-tight">{alert.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{alert.description}</p>

                      <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground flex-wrap">
                        <span className="flex items-center gap-1"><Clock className="size-3" />{alert.timestamp}</span>
                        <span className="flex items-center gap-1 font-mono"><MapPin className="size-3" />{alert.coords}</span>
                        <span className="flex items-center gap-1"><Users className="size-3" />Assigned: {alert.team}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {!alert.acknowledged && (
                        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => acknowledge(alert.id)}>Acknowledge</Button>
                      )}

                      {/* Dispatch Dialog */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="outline" className="h-7 text-xs" disabled={alert.dispatched}>
                            {alert.dispatched ? "Dispatched" : "Dispatch"}
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle className="text-sm flex items-center gap-2">
                              <Users className="size-4 text-primary" /> Dispatch Response
                            </DialogTitle>
                          </DialogHeader>
                          <div className="space-y-3 mt-2">
                            <div>
                              <Label className="text-xs mb-1 block">Select Team</Label>
                              <Select defaultValue={alert.team}>
                                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  {MOCK_TEAMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label className="text-xs mb-1.5 block">Assets</Label>
                              <div className="space-y-1.5">
                                {MOCK_ASSETS.map(asset => (
                                  <div key={asset} className="flex items-center gap-2">
                                    <Checkbox id={asset} checked={selectedAssets.includes(asset)}
                                      onCheckedChange={v => setSelectedAssets(prev => v ? [...prev, asset] : prev.filter(a => a !== asset))} />
                                    <Label htmlFor={asset} className="text-xs cursor-pointer">{asset}</Label>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div>
                              <Label className="text-xs mb-1 block">Notes</Label>
                              <Textarea className="text-xs h-20 resize-none" placeholder="Mission briefing notes..." />
                            </div>
                            <Button
                              size="sm"
                              className="w-full bg-primary text-primary-foreground text-xs"
                              onClick={() => dispatch(alert.id)}
                            >
                              Confirm Dispatch
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>

                      {/* Details Sheet */}
                      <Sheet>
                        <SheetTrigger asChild>
                          <Button size="sm" variant="ghost" className="h-7 text-xs"><ChevronRight className="size-4" /></Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-[380px]">
                          <SheetHeader>
                            <SheetTitle className="text-sm flex items-center gap-2">
                              <alert.icon className="size-4" style={{ color: alert.color }} />
                              Alert Details
                            </SheetTitle>
                          </SheetHeader>
                          <div className="mt-4 space-y-4">
                            <div>
                              <p className="font-semibold text-sm mb-1">{alert.title}</p>
                              <p className="text-xs text-muted-foreground leading-relaxed">{alert.description}</p>
                            </div>
                            <Separator />
                            <div>
                              <p className="text-xs font-semibold mb-2">Timeline</p>
                              <div className="space-y-2">
                                {(alert.timeline ?? []).map((t, i) => (
                                  <div key={i} className="flex items-start gap-2">
                                    <span className="size-4 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                                      <span className="size-1.5 rounded-full bg-primary" />
                                    </span>
                                    <div>
                                      <p className="text-[10px] font-mono text-muted-foreground">{t.time}</p>
                                      <p className="text-xs">{t.event}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <Separator />
                            <div>
                              <p className="text-xs font-semibold mb-1.5">Add Comment</p>
                              <Textarea className="text-xs h-20 resize-none" placeholder="Add a comment..." />
                              <Button size="sm" variant="outline" className="mt-2 text-xs">Add Comment</Button>
                            </div>
                          </div>
                        </SheetContent>
                      </Sheet>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
