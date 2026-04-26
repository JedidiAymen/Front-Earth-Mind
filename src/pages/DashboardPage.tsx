import { useState, useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import {
  Map, Users, Brain, Flame, Wind, TreePine, Waves,
  AlertTriangle, Clock, MapPin, ChevronRight, Activity, Zap,
  CheckCircle, Radio, BarChart3,
} from "lucide-react"
import GeoMap from "@/components/ui/geo-map"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"

// ── Mock Data ──────────────────────────────────────────────────────────────────

const INITIAL_ALERTS = [
  { id: 1, severity: "Critique", title: "Incendie détecté — Est de l'Amazonie", location: "Pará, Brésil", mins: 2, icon: Flame, color: "#ef4444" },
  { id: 2, severity: "Avertissement", title: "Seuil de qualité de l'air dépassé", location: "Jakarta, Indonésie", mins: 7, icon: Wind, color: "#f97316" },
  { id: 3, severity: "Critique", title: "Activité de déforestation illégale", location: "Bassin du Congo, RDC", mins: 14, icon: TreePine, color: "#ef4444" },
  { id: 4, severity: "Info", title: "Risque de crue éclair — Région du delta", location: "Delta du Mékong, Vietnam", mins: 21, icon: Waves, color: "#3b82f6" },
  { id: 5, severity: "Avertissement", title: "Chute du NDVI détectée — Sahel", location: "Zone Sahel, Mali", mins: 35, icon: BarChart3, color: "#f97316" },
  { id: 6, severity: "Info", title: "Passage satellite terminé", location: "Toundra sibérienne, Russie", mins: 48, icon: Activity, color: "#3b82f6" },
  { id: 7, severity: "Critique", title: "Rejet toxique détecté", location: "Delta de Lagos, Nigeria", mins: 56, icon: Wind, color: "#ef4444" },
  { id: 8, severity: "Avertissement", title: "Événement de blanchissement corallien", location: "Archipel indonésien", mins: 72, icon: Waves, color: "#f97316" },
  { id: 9, severity: "Info", title: "Incendie maîtrisé — Patagonie", location: "Santa Cruz, Argentine", mins: 95, icon: CheckCircle, color: "#3b82f6" },
  { id: 10, severity: "Avertissement", title: "Risque de sécheresse en hausse", location: "Atacama, Chili", mins: 112, icon: AlertTriangle, color: "#f97316" },
]

const NEW_ALERT_POOL = [
  { severity: "Critique", title: "Nouveau point chaud d'incendie détecté", location: "Bornéo, Malaisie", icon: Flame, color: "#ef4444" },
  { severity: "Avertissement", title: "Panache de fumée en expansion", location: "Cerrado, Brésil", icon: Wind, color: "#f97316" },
  { severity: "Info", title: "Équipe de bénévoles déployée", location: "Sumatra, Indonésie", icon: Users, color: "#3b82f6" },
  { severity: "Critique", title: "Activité d'exploitation minière illégale", location: "Delta de l'Orénoque, Venezuela", icon: AlertTriangle, color: "#ef4444" },
  { severity: "Avertissement", title: "Niveau d'eau en hausse", location: "Delta du Gange, Bangladesh", icon: Waves, color: "#f97316" },
]

const HOTSPOTS = [
  { id: 1, lat: -3.5, lng: -55.0, type: "incendie", icon: Flame, color: "#ef4444", label: "Incendie en Amazonie", severity: "Critique", area: "142 km²", detected: "il y a 2 h", action: "Déployer une unité aérienne pour coordonner le confinement avec les brigades locales" },
  { id: 2, lat: -6.21, lng: 106.85, type: "pollution", icon: Wind, color: "#f97316", label: "Smog de Jakarta", severity: "Avertissement", area: "380 km²", detected: "il y a 4 h", action: "Émettre un avis de qualité de l'air et surveiller le réseau de capteurs" },
  { id: 3, lat: -0.5, lng: 24.0, type: "déforestation", icon: TreePine, color: "#a16207", label: "Coupes au Congo", severity: "Critique", area: "89 km²", detected: "il y a 6 h", action: "Alerter les autorités de la RDC et documenter les preuves satellites" },
  { id: 4, lat: 11.5, lng: 104.5, type: "inondation", icon: Waves, color: "#3b82f6", label: "Inondation du Mékong", severity: "Avertissement", area: "215 km²", detected: "il y a 1 h", action: "Coordonner le soutien à l'évacuation avec les ONG régionales" },
  { id: 5, lat: 62.0, lng: 110.0, type: "incendie", icon: Flame, color: "#ef4444", label: "Incendie en Sibérie", severity: "Avertissement", area: "2 340 km²", detected: "il y a 12 h", action: "Surveiller les données satellite et la direction du vent" },
  { id: 6, lat: 14.0, lng: -3.0, type: "déforestation", icon: TreePine, color: "#a16207", label: "Érosion du Sahel", severity: "Info", area: "67 km²", detected: "il y a 3 h", action: "Programmer un drone d'arpentage pour documentation" },
  { id: 7, lat: 6.45, lng: 3.39, type: "pollution", icon: Wind, color: "#f97316", label: "Delta de Lagos", severity: "Critique", area: "128 km²", detected: "il y a 30 min", action: "Protocole d'urgence — alerter les garde-côtes" },
  { id: 8, lat: 23.0, lng: 90.0, type: "inondation", icon: Waves, color: "#3b82f6", label: "Delta du Bangladesh", severity: "Avertissement", area: "520 km²", detected: "il y a 8 h", action: "Pré-positionner les vivres d'urgence dans les zones à haut risque" },
]

const AI_AGENTS = [
  { name: "SatWatch-Alpha", type: "Surveillance satellite", status: "Actif", task: "Balayage de la grille Amazonie B-7", updated: "il y a 2 min", statusColor: "#22c55e" },
  { name: "FireGuard-7", type: "Détection d'incendies", status: "Alerte", task: "Incendie confirmé — État du Pará", updated: "À l'instant", statusColor: "#ef4444" },
  { name: "DeforestBot-3", type: "Surveillance forestière", status: "Analyse", task: "Recoupement des données NDVI", updated: "il y a 5 min", statusColor: "#f59e0b" },
  { name: "PollutionScan", type: "Qualité de l'air", status: "Actif", task: "Surveillance de 47 nœuds capteurs", updated: "il y a 1 min", statusColor: "#22c55e" },
]

const FIELD_REPORTS = [
  { reporter: "Amara Diallo", initials: "AD", location: "Zone Sahel, Mali", type: "Déforestation", status: "En attente", submitted: "il y a 12 min" },
  { reporter: "Carlos Mendes", initials: "CM", location: "Bassin amazonien, Brésil", type: "Incendie", status: "Vérifié", submitted: "il y a 34 min" },
  { reporter: "Li Wei", initials: "LW", location: "Delta du Mékong, Vietnam", type: "Inondation", status: "Escaladé", submitted: "il y a 1 h" },
  { reporter: "Fatima Al-Hassan", initials: "FA", location: "Forêt du Congo, RDC", type: "Exploitation illégale", status: "En attente", submitted: "il y a 2 h" },
  { reporter: "Ivan Petrov", initials: "IP", location: "Toundra sibérienne, Russie", type: "Pollution", status: "Vérifié", submitted: "il y a 3 h" },
  { reporter: "Siti Rahayu", initials: "SR", location: "Bornéo, Indonésie", type: "Déforestation", status: "Escaladé", submitted: "il y a 4 h" },
]

const OPERATIONS = [
  { name: "Opération Bouclier Vert", ngo: "GreenPeace Tech", region: "Bassin amazonien", progress: 68, teams: 4, started: "12 mars", status: "Active" },
  { name: "Veille forestière du Congo", ngo: "WWF Digital", region: "Forêt du Congo", progress: 41, teams: 7, started: "8 mars", status: "Active" },
  { name: "Réponse aux inondations du Mékong", ngo: "ReForest Now", region: "Delta du Mékong", progress: 83, teams: 12, started: "1er mars", status: "Critique" },
]

const RISK_BARS = [
  { day: "Lun", risk: 40 }, { day: "Mar", risk: 65 }, { day: "Mer", risk: 55 },
  { day: "Jeu", risk: 80 }, { day: "Ven", risk: 73 }, { day: "Sam", risk: 90 }, { day: "Dim", risk: 60 },
]

// ── Component ──────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const navigate = useNavigate()
  const [stats, setStats] = useState({ crises: 47, km2: 2847, reports: 183, accuracy: 94.7 })
  const [alerts, setAlerts] = useState(INITIAL_ALERTS)
  const [selectedHotspot, setSelectedHotspot] = useState<typeof HOTSPOTS[0] | null>(null)
  const [agents, setAgents] = useState(AI_AGENTS)
  const [pulsing, setPulsing] = useState<number[]>([])
  const alertIdRef = useRef(100)
  const poolIdx = useRef(0)

  // Live simulations
  useEffect(() => {
    // Add new alert every 8s
    const alertInterval = setInterval(() => {
      const pool = NEW_ALERT_POOL[poolIdx.current % NEW_ALERT_POOL.length]
      poolIdx.current++
      alertIdRef.current++
      setAlerts(prev => [
        { ...pool, id: alertIdRef.current, mins: 0, isNew: true } as any,
        ...prev.slice(0, 9),
      ])
    }, 8000)

    // Tick stats every 12s
    const statsInterval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        crises: prev.crises + (Math.random() > 0.5 ? 1 : 0),
        reports: prev.reports + Math.floor(Math.random() * 3),
      }))
    }, 12000)

    // Cycle agent status every 15s
    const agentInterval = setInterval(() => {
      setAgents(prev => {
        const updated = [...prev]
        const i = Math.floor(Math.random() * updated.length)
        const statuses = ["Actif", "Analyse", "Alerte"]
        updated[i] = { ...updated[i], status: statuses[Math.floor(Math.random() * statuses.length)], updated: "À l'instant" }
        return updated
      })
    }, 15000)

    // Pulse random hotspot every 5s
    const pulseInterval = setInterval(() => {
      const id = HOTSPOTS[Math.floor(Math.random() * HOTSPOTS.length)].id
      setPulsing([id])
      setTimeout(() => setPulsing([]), 2000)
    }, 5000)

    return () => {
      clearInterval(alertInterval)
      clearInterval(statsInterval)
      clearInterval(agentInterval)
      clearInterval(pulseInterval)
    }
  }, [])

  const getSeverityColor = (s: string) => {
    if (s === "Critique") return "destructive"
    if (s === "Avertissement") return "outline"
    return "secondary"
  }

  const getStatusBadge = (s: string) => {
    if (s === "En attente") return { bg: "oklch(0.75 0.15 80 / 0.15)", color: "oklch(0.75 0.15 80)", label: "En attente" }
    if (s === "Vérifié") return { bg: "oklch(0.6731 0.1624 144.2083 / 0.15)", color: "oklch(0.6731 0.1624 144.2083)", label: "Vérifié" }
    return { bg: "oklch(0.5386 0.1937 26.7249 / 0.15)", color: "oklch(0.5386 0.1937 26.7249)", label: "Escaladé" }
  }

  return (
    <div className="p-6 space-y-6">

      {/* ── Top Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Crises actives", value: stats.crises, sub: "+3 depuis hier", icon: AlertTriangle, accent: "#ef4444", bg: "oklch(0.5386 0.1937 26.7249 / 0.1)" },
          { label: "Zones surveillées", value: `${stats.km2.toLocaleString()} km²`, sub: "dans 12 régions", icon: Map, accent: "oklch(0.6731 0.1624 144.2083)", bg: "oklch(0.6731 0.1624 144.2083 / 0.1)" },
          { label: "Rapports citoyens du jour", value: stats.reports, sub: "↑ 23% vs sem. dernière", icon: Users, accent: "oklch(0.65 0.15 230)", bg: "oklch(0.65 0.15 230 / 0.1)" },
          { label: "Précision IA", value: `${stats.accuracy}%`, sub: "sur les 30 derniers jours", icon: Brain, accent: "oklch(0.75 0.15 80)", bg: "oklch(0.75 0.15 80 / 0.1)" },
        ].map((s) => (
          <Card key={s.label} className="relative overflow-hidden">
            <CardContent className="pt-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                  <p className="text-2xl font-bold font-sans" style={{ color: s.accent }}>{s.value}</p>
                  <p className="text-[11px] text-muted-foreground mt-1">{s.sub}</p>
                </div>
                <div className="size-9 rounded-lg flex items-center justify-center" style={{ background: s.bg }}>
                  <s.icon className="size-4" style={{ color: s.accent }} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Map + Alerts ── */}
      <div className="grid lg:grid-cols-3 gap-4">

        {/* Crisis Map Preview */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Map className="size-4 text-primary" />
                Carte de crise — En direct
                <span className="flex items-center gap-1 ml-1">
                  <span className="size-1.5 rounded-full bg-primary animate-blink-live" style={{ boxShadow: "0 0 6px oklch(0.6731 0.1624 144.2083)" }} />
                  <span className="text-[10px] text-primary font-mono font-semibold">EN DIRECT</span>
                </span>
              </CardTitle>
              <Button variant="ghost" size="sm" className="text-xs gap-1 h-7" onClick={() => navigate("/map")}>
                Ouvrir la carte complète <ChevronRight className="size-3" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="relative h-72 overflow-hidden rounded-b-xl">
              <GeoMap
                center={[10, 0]}
                zoom={2}
                interactive={false}
                markers={HOTSPOTS.map(h => ({
                  id: h.id,
                  lat: h.lat,
                  lng: h.lng,
                  color: h.color,
                  label: h.label,
                  sublabel: `${h.severity} · ${h.area}`,
                  pulsing: pulsing.includes(h.id),
                  onClick: () => setSelectedHotspot(h),
                }))}
              />
              {/* Legend overlay */}
              <div className="absolute bottom-3 left-3 flex gap-2 text-[10px] flex-wrap z-[1000] pointer-events-none">
                {[{ c: "#ef4444", l: "Incendie" }, { c: "#f97316", l: "Pollution" }, { c: "#a16207", l: "Déforestation" }, { c: "#3b82f6", l: "Inondation" }].map(x => (
                  <div key={x.l} className="flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded-full px-2.5 py-1">
                    <span className="size-2 rounded-full" style={{ background: x.c }} />
                    <span className="text-white/80 font-medium">{x.l}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Controlled hotspot detail sheet */}
        <Sheet open={!!selectedHotspot} onOpenChange={(open) => !open && setSelectedHotspot(null)}>
          <SheetContent side="right" className="w-[340px]">
            {selectedHotspot && (
              <>
                <SheetHeader>
                  <div className="h-1 rounded-full mb-4 -mx-6" style={{ background: selectedHotspot.color }} />
                  <SheetTitle className="flex items-center gap-2 text-base">
                    <div className="size-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: selectedHotspot.color + "22" }}>
                      <selectedHotspot.icon className="size-4" style={{ color: selectedHotspot.color }} />
                    </div>
                    {selectedHotspot.label}
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-4 space-y-4">
                  <div className="flex gap-2 flex-wrap">
                    <Badge className="text-xs border-0" style={{ background: selectedHotspot.color + "22", color: selectedHotspot.color }}>
                      {selectedHotspot.severity}
                    </Badge>
                    <Badge variant="outline" className="text-xs capitalize">{selectedHotspot.type}</Badge>
                  </div>
                  <div className="rounded-xl border border-border/50 divide-y divide-border/50 overflow-hidden">
                    <div className="flex justify-between px-3 py-2">
                      <span className="text-muted-foreground text-xs">Zone affectée</span>
                      <span className="font-mono font-semibold text-xs">{selectedHotspot.area}</span>
                    </div>
                    <div className="flex justify-between px-3 py-2">
                      <span className="text-muted-foreground text-xs">Détectée</span>
                      <span className="font-mono text-xs">{selectedHotspot.detected}</span>
                    </div>
                    <div className="px-3 py-2">
                      <p className="text-muted-foreground text-[10px] uppercase tracking-wider mb-1">Action recommandée</p>
                      <p className="text-xs leading-relaxed">{selectedHotspot.action}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Button size="sm" className="flex-1 text-xs">Déployer l'équipe</Button>
                    <Button size="sm" variant="outline" className="flex-1 text-xs">Rapport IA</Button>
                  </div>
                </div>
              </>
            )}
          </SheetContent>
        </Sheet>

        {/* Alerts Feed */}
        <Card className="flex flex-col">
          <CardHeader className="pb-3 shrink-0">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-sm">
                <AlertTriangle className="size-4 text-destructive" />
                Flux d'alertes
                <span className="flex items-center gap-1 ml-1">
                  <span className="size-1.5 rounded-full bg-primary animate-blink-live" />
                  <span className="text-[10px] text-primary font-mono font-semibold">EN DIRECT</span>
                </span>
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0 flex-1 min-h-0">
            <ScrollArea className="h-[262px] px-4">
              <div className="space-y-2 pb-3">
                {alerts.map((a, i) => (
                  <div
                    key={a.id}
                    className="flex items-start gap-2 p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all"
                    style={{ animation: i === 0 ? "fade-in-up 0.4s ease-out" : undefined }}
                  >
                    <div className="size-6 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ background: a.color + "22" }}>
                      <a.icon className="size-3" style={{ color: a.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1 mb-0.5">
                        <span
                          className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full"
                          style={{
                            background: a.severity === "Critical" ? "#ef444422" : a.severity === "Warning" ? "oklch(0.75 0.15 80 / 0.15)" : "oklch(0.65 0.15 230 / 0.15)",
                            color: a.severity === "Critical" ? "#ef4444" : a.severity === "Warning" ? "oklch(0.75 0.15 80)" : "oklch(0.65 0.15 230)",
                          }}
                        >
                          {a.severity}
                        </span>
                      </div>
                      <p className="text-xs font-medium leading-tight truncate">{a.title}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{a.location}</p>
                      <p className="text-[10px] text-muted-foreground font-mono">{a.mins === 0 ? "À l'instant" : `il y a ${a.mins} min`}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
          <div className="px-4 py-3 border-t border-border/50">
            <Button variant="ghost" size="sm" className="w-full text-xs gap-1 h-7" onClick={() => navigate("/alerts")}>
              Voir toutes les alertes <ChevronRight className="size-3" />
            </Button>
          </div>
        </Card>
      </div>

      {/* ── AI Predictions Row ── */}
      <div className="grid lg:grid-cols-3 gap-4">

        {/* Wildfire Risk Bars */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Flame className="size-4 text-destructive" />
              Risque d'incendie — 7 prochains jours
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-1.5 h-24">
              {RISK_BARS.map((b) => {
                const r = b.risk
                const color = r >= 75 ? "#ef4444" : r >= 50 ? "#f97316" : r >= 30 ? "#f59e0b" : "#22c55e"
                return (
                  <div key={b.day} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full rounded-t-sm transition-all" style={{ height: `${r}%`, background: color + "cc" }} />
                    <span className="text-[9px] text-muted-foreground">{b.day}</span>
                  </div>
                )
              })}
            </div>
            <p className="text-[10px] text-muted-foreground mt-2">Pic de risque : samedi (90/100)</p>
          </CardContent>
        </Card>

        {/* Deforestation Forecast SVG */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <TreePine className="size-4" style={{ color: "#a16207" }} />
              Prévision de déforestation — 30 jours
            </CardTitle>
          </CardHeader>
          <CardContent>
            <svg viewBox="0 0 200 80" className="w-full h-20">
              <defs>
                <linearGradient id="defGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a16207" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#a16207" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M 0 65 C 20 60, 35 55, 50 50 C 65 45, 75 48, 90 42 C 105 36, 115 30, 130 25 C 145 20, 165 18, 180 14 L 200 10" fill="none" stroke="#a16207" strokeWidth="2" />
              <path d="M 0 65 C 20 60, 35 55, 50 50 C 65 45, 75 48, 90 42 C 105 36, 115 30, 130 25 C 145 20, 165 18, 180 14 L 200 10 L 200 80 L 0 80 Z" fill="url(#defGrad)" />
            </svg>
            <p className="text-xs font-semibold text-destructive">Perte projetée : 847 km² en 30 jours</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Confiance : 88% · Points chauds Congo et Amazonie</p>
          </CardContent>
        </Card>

        {/* AI Agents */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Brain className="size-4 text-primary" />
              Agents IA actifs
              <Badge variant="outline" className="text-[10px] ml-auto">4 en cours</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {agents.map((ag) => (
              <div key={ag.name} className="flex items-center gap-2 p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all">
                <span
                  className="size-2 rounded-full shrink-0 animate-blink-live"
                  style={{ background: ag.statusColor, boxShadow: `0 0 6px ${ag.statusColor}88` }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{ag.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{ag.task}</p>
                </div>
                <span className="text-[9px] text-muted-foreground font-mono shrink-0">{ag.updated}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* ── Field Reports Table ── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Zap className="size-4 text-primary" />
            Rapports de terrain récents
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Auteur</TableHead>
                <TableHead>Lieu</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Soumis</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {FIELD_REPORTS.map((r) => {
                const s = getStatusBadge(r.status)
                return (
                  <TableRow key={r.reporter}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar size="sm">
                          <AvatarFallback className="text-[10px] bg-primary/15 text-primary">{r.initials}</AvatarFallback>
                        </Avatar>
                        <span className="text-xs font-medium">{r.reporter}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      <div className="flex items-center gap-1"><MapPin className="size-3" />{r.location}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px]">{r.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: s.bg, color: s.color }}>{s.label}</span>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground font-mono">{r.submitted}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" className="h-6 text-[10px] px-2">Examiner</Button>
                        <Button size="sm" variant="outline" className="h-6 text-[10px] px-2">Approuver</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ── Active Operations ── */}
      <div>
        <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Activity className="size-4 text-primary" /> Opérations actives
        </h2>
        <div className="grid lg:grid-cols-3 gap-4">
          {OPERATIONS.map((op) => (
            <Card key={op.name}>
              <CardContent className="pt-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-semibold leading-tight">{op.name}</p>
                    <p className="text-[11px] text-muted-foreground">{op.ngo}</p>
                  </div>
                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                    style={{
                      background: op.status === "Critique" ? "#ef444422" : "oklch(0.6731 0.1624 144.2083 / 0.15)",
                      color: op.status === "Critique" ? "#ef4444" : "oklch(0.6731 0.1624 144.2083)",
                    }}
                  >
                    {op.status}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <MapPin className="size-3" /> {op.region}
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-muted-foreground">Avancement</span>
                    <span className="font-mono font-semibold">{op.progress}%</span>
                  </div>
                  <Progress value={op.progress} className="h-1.5" />
                </div>
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="size-3" /> {op.teams} équipes</span>
                  <span className="flex items-center gap-1"><Clock className="size-3" /> Depuis le {op.started}</span>
                </div>
                <Button size="sm" variant="outline" className="w-full h-7 text-xs">Voir les détails</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
