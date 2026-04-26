import { useState, useEffect, useRef } from "react"
import { Brain, Flame, TreePine, Wind, Sparkles, Activity, CheckCircle, XCircle, Play, Pause, Eye, AlertTriangle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

// ── Mock Data ──────────────────────────────────────────────────────────────────

const INITIAL_AGENTS = [
  { name: "SatWatch-Alpha", type: "Surveillance satellite", status: "Actif", task: "Balayage de la grille Amazonie B-7", last: "il y a 2 min", statusColor: "#22c55e" },
  { name: "FireGuard-7", type: "Détection d'incendies", status: "Alerte", task: "Incendie confirmé — État du Pará", last: "À l'instant", statusColor: "#ef4444" },
  { name: "DeforestBot-3", type: "Surveillance forestière", status: "Analyse", task: "Recoupement des données NDVI", last: "il y a 5 min", statusColor: "#f59e0b" },
  { name: "PollutionScan", type: "Qualité de l'air", status: "Actif", task: "Surveillance de 47 nœuds capteurs", last: "il y a 1 min", statusColor: "#22c55e" },
  { name: "FloodPredict", type: "Hydrologie", status: "Actif", task: "Niveaux d'eau du Mékong nominaux", last: "il y a 3 min", statusColor: "#22c55e" },
]

const ANOMALIES = [
  { id: "ANM-8041", region: "Bassin amazonien", type: "Chute rapide du NDVI", detected: "2026-04-24 14:32", confidence: 96, severity: "Critique", action: "Déployer satellite + équipe terrain", status: "Nouveau" },
  { id: "ANM-8040", region: "Forêt du Congo", type: "Anomalie thermique", detected: "2026-04-24 12:15", confidence: 88, severity: "Critique", action: "Recouper imagerie SAR", status: "En cours d'examen" },
  { id: "ANM-8039", region: "Métro Jakarta", type: "Pic d'AQI", detected: "2026-04-24 10:00", confidence: 82, severity: "Avertissement", action: "Vérification du réseau de capteurs", status: "Confirmé" },
  { id: "ANM-8038", region: "Delta du Mékong", type: "Hausse du niveau d'eau +2,3 m", detected: "2026-04-24 08:45", confidence: 91, severity: "Avertissement", action: "Pré-positionner la réponse d'urgence", status: "Confirmé" },
  { id: "ANM-8037", region: "Toundra sibérienne", type: "Flux de méthane détecté", detected: "2026-04-23 22:30", confidence: 74, severity: "Info", action: "Programmer une sonde atmosphérique", status: "En cours d'examen" },
  { id: "ANM-8036", region: "Zone Sahel", type: "Schéma de désertification", detected: "2026-04-23 18:00", confidence: 68, severity: "Info", action: "Analyse de tendance à long terme", status: "Rejeté" },
  { id: "ANM-8035", region: "Delta de Lagos", type: "Rejet chimique", detected: "2026-04-23 14:20", confidence: 94, severity: "Critique", action: "Protocole de confinement d'urgence", status: "Confirmé" },
  { id: "ANM-8034", region: "Bornéo", type: "Baisse d'humidité de la tourbe", detected: "2026-04-23 10:10", confidence: 87, severity: "Avertissement", action: "Escalade du risque incendie", status: "En cours d'examen" },
]

const WILDFIRE_ZONES = [
  { zone: "État du Pará, Brésil", score: 91, trend: "↑" },
  { zone: "Kalimantan oriental, Indonésie", score: 78, trend: "↑" },
  { zone: "Krasnoïarsk, Russie", score: 64, trend: "→" },
]

const DEFOREST_ZONES = [
  { zone: "Mato Grosso, Brésil", rate: "18,4 km²/jour", trend: "↑" },
  { zone: "Sumatra Nord", rate: "12,1 km²/jour", trend: "→" },
  { zone: "Bassin du Congo, RDC", rate: "8,7 km²/jour", trend: "↑" },
]

const POLLUTION_ZONES = [
  { zone: "Jakarta, Indonésie", aqi: 187, level: "Très malsain" },
  { zone: "Couloir de Pékin", aqi: 142, level: "Malsain" },
  { zone: "Delta de Lagos, Nigeria", aqi: 231, level: "Dangereux" },
]

// ── Component ──────────────────────────────────────────────────────────────────

export default function AIInsightsPage() {
  const [agents, setAgents] = useState(INITIAL_AGENTS)
  const [anomalies, setAnomalies] = useState(ANOMALIES)
  const [reportOpen, setReportOpen] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [genProgress, setGenProgress] = useState(0)
  const [reportDone, setReportDone] = useState(false)
  const [modelConfidence, setModelConfidence] = useState(94.7)

  useEffect(() => {
    const interval = setInterval(() => {
      const statuses = [
        { status: "Actif", statusColor: "#22c55e", task: "Balayage des données satellite" },
        { status: "Analyse", statusColor: "#f59e0b", task: "Traitement des anomalies NDVI" },
        { status: "Alerte", statusColor: "#ef4444", task: "Nouvel incident détecté" },
        { status: "Actif", statusColor: "#22c55e", task: "Surveillance du réseau de capteurs" },
      ]
      setAgents(prev => {
        const updated = [...prev]
        const i = Math.floor(Math.random() * updated.length)
        const s = statuses[Math.floor(Math.random() * statuses.length)]
        updated[i] = { ...updated[i], ...s, last: "À l'instant" }
        return updated
      })
      setModelConfidence(prev => Math.max(90, Math.min(98, prev + (Math.random() - 0.5) * 0.4)))
    }, 15000)
    return () => clearInterval(interval)
  }, [])

  const handleGenerate = () => {
    setGenerating(true)
    setGenProgress(0)
    setReportDone(false)
    const step = setInterval(() => {
      setGenProgress(prev => {
        if (prev >= 100) {
          clearInterval(step)
          setGenerating(false)
          setReportDone(true)
          return 100
        }
        return prev + 3
      })
    }, 90)
  }

  const handleConfirmAnomaly = (id: string) => {
    setAnomalies(prev => prev.map(a => a.id === id ? { ...a, status: "Confirmé" } : a))
  }

  const handleDismissAnomaly = (id: string) => {
    setAnomalies(prev => prev.map(a => a.id === id ? { ...a, status: "Rejeté" } : a))
  }

  const statusBadge = (s: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      "Nouveau": { bg: "oklch(0.65 0.15 230 / 0.15)", color: "oklch(0.65 0.15 230)" },
      "En cours d'examen": { bg: "oklch(0.75 0.15 80 / 0.15)", color: "oklch(0.75 0.15 80)" },
      "Confirmé": { bg: "oklch(0.5386 0.1937 26.7249 / 0.15)", color: "#ef4444" },
      "Rejeté": { bg: "oklch(0.5 0 0 / 0.1)", color: "oklch(0.55 0 0)" },
    }
    return map[s] ?? map["Nouveau"]
  }

  return (
    <div className="p-6 space-y-6">

      {/* ── Engine Status ── */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            {/* Status */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="size-10 rounded-xl bg-primary/15 flex items-center justify-center">
                <Brain className="size-5 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="size-2 rounded-full bg-primary animate-blink-live" style={{ boxShadow: "0 0 6px oklch(0.6731 0.1624 144.2083)" }} />
                  <span className="text-xs font-bold text-primary">OPÉRATIONNEL</span>
                </div>
                <p className="text-[11px] text-muted-foreground font-mono">EarthMind-ML v3.1 · Hybride Transformer + GNN</p>
              </div>
            </div>

            <Separator orientation="vertical" className="h-12 hidden md:block" />

            {/* Metrics */}
            <div className="grid grid-cols-4 gap-4 flex-1">
              {[
                { label: "Précision", value: "94,7%" }, { label: "Précision (P)", value: "91,2%" },
                { label: "Rappel", value: "96,3%" }, { label: "Score F1", value: "93,7%" },
              ].map(m => (
                <div key={m.label} className="text-center">
                  <p className="text-xl font-bold font-sans text-primary">{m.value}</p>
                  <p className="text-[10px] text-muted-foreground">{m.label}</p>
                </div>
              ))}
            </div>

            <Separator orientation="vertical" className="h-12 hidden md:block" />

            {/* Training info */}
            <div className="shrink-0 text-xs text-muted-foreground space-y-1 min-w-[160px]">
              <p>Dernier entraînement : <span className="text-foreground">il y a 6 heures</span></p>
              <p>Prochain entraînement : <span className="text-foreground">dans 18 heures</span></p>
              <p>Points de données : <span className="text-foreground font-mono">847 293</span></p>
              <div className="mt-1.5">
                <div className="flex justify-between text-[10px] mb-1">
                  <span>Confiance du modèle</span>
                  <span className="font-mono">{modelConfidence.toFixed(1)}%</span>
                </div>
                <Progress value={modelConfidence} className="h-1" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Prediction Cards ── */}
      <div className="grid lg:grid-cols-3 gap-4">

        {/* Wildfire Risk Gauge */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2"><Flame className="size-4 text-destructive" />Indice de risque incendie — 7 jours</CardTitle>
            <CardDescription className="text-xs">Régions cibles : Amazonie + Asie du SE</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Semicircle meter */}
            <div className="flex justify-center">
              <div className="relative w-36 h-20">
                <svg viewBox="0 0 140 80" className="w-full h-full">
                  <path d="M 10 75 A 60 60 0 0 1 130 75" fill="none" stroke="oklch(0.5386 0.1937 26.7249 / 0.15)" strokeWidth="14" strokeLinecap="round" />
                  <path d="M 10 75 A 60 60 0 0 1 130 75" fill="none" stroke="url(#riskGrad)" strokeWidth="14" strokeLinecap="round"
                    strokeDasharray={`${3.14 * 120 * 0.73} ${3.14 * 120 * 0.27}`} />
                  <defs>
                    <linearGradient id="riskGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#22c55e" />
                      <stop offset="50%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#ef4444" />
                    </linearGradient>
                  </defs>
                  <text x="70" y="68" textAnchor="middle" className="text-base font-bold" fill="var(--foreground)" fontSize="20" fontWeight="700">73</text>
                  <text x="70" y="78" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8">ÉLEVÉ</text>
                </svg>
              </div>
            </div>
            <p className="text-xs text-center text-destructive font-semibold">RISQUE ÉLEVÉ — 73/100</p>
            <div className="space-y-2">
              {WILDFIRE_ZONES.map(z => (
                <div key={z.zone} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground truncate">{z.zone}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div className="h-full rounded-full bg-destructive" style={{ width: `${z.score}%` }} />
                    </div>
                    <span className="font-mono text-[10px] w-6 text-right">{z.score}</span>
                    <span className="text-destructive text-[10px]">{z.trend}</span>
                  </div>
                </div>
              ))}
            </div>
            <Button size="sm" variant="outline" className="w-full h-7 text-xs">Voir les détails</Button>
          </CardContent>
        </Card>

        {/* Deforestation Forecast */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2"><TreePine className="size-4" style={{ color: "#a16207" }} />Prévision de déforestation — 30 jours</CardTitle>
            <CardDescription className="text-xs">Confiance : 88% · Analyse NDVI + SAR</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <svg viewBox="0 0 200 70" className="w-full">
              <defs>
                <linearGradient id="defFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a16207" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#a16207" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M 0 60 C 15 56, 28 50, 40 45 C 55 39, 65 44, 80 38 C 95 32, 108 24, 122 19 C 136 14, 155 12, 170 8 L 200 4" fill="none" stroke="#a16207" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M 0 60 C 15 56, 28 50, 40 45 C 55 39, 65 44, 80 38 C 95 32, 108 24, 122 19 C 136 14, 155 12, 170 8 L 200 4 L 200 70 L 0 70 Z" fill="url(#defFill)" />
              {/* Grid lines */}
              {[17, 34, 52, 70].map(y => <line key={y} x1="0" y1={y} x2="200" y2={y} stroke="var(--border)" strokeWidth="0.5" strokeDasharray="3 3" />)}
            </svg>
            <p className="text-sm font-bold text-destructive">Perte projetée : 847 km²</p>
            <p className="text-[11px] text-muted-foreground">au cours des 30 prochains jours sur les zones surveillées</p>
            <div className="space-y-1.5 mt-2">
              {DEFOREST_ZONES.map(z => (
                <div key={z.zone} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground truncate">{z.zone}</span>
                  <span className="font-mono text-[10px] shrink-0 text-destructive font-semibold">{z.rate}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Pollution Spread */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2"><Wind className="size-4" style={{ color: "#f97316" }} />Modèle de dispersion de pollution — 72h</CardTitle>
            <CardDescription className="text-xs">Prévision de dispersion liée au vent</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Wind direction indicator */}
            <div className="flex justify-center">
              <div className="relative size-20">
                <div className="absolute inset-0 rounded-full border-2 border-border/50" />
                <div className="absolute inset-3 rounded-full border border-border/30" />
                {["N", "E", "S", "O"].map((d, i) => (
                  <span key={d} className="absolute text-[10px] text-muted-foreground font-mono font-semibold"
                    style={{ top: i === 0 ? "2px" : i === 2 ? "auto" : "50%", bottom: i === 2 ? "2px" : "auto", left: i === 3 ? "4px" : i === 1 ? "auto" : "50%", right: i === 1 ? "4px" : "auto", transform: (i === 0 || i === 2) ? "translateX(-50%)" : "translateY(-50%)" }}
                  >
                    {d}
                  </span>
                ))}
                {/* Wind arrow */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative size-1.5 bg-orange-400 rounded-full">
                    <div className="absolute w-px h-8 bg-orange-400 left-1/2 -translate-x-1/2 -top-8 origin-bottom" style={{ transform: "rotate(-35deg) translateX(-50%)" }} />
                    <div className="absolute w-0 h-0 border-l-2 border-r-2 border-b-4 border-l-transparent border-r-transparent border-b-orange-400 left-1/2" style={{ top: "-34px", transform: "rotate(-35deg) translateX(-50%)" }} />
                  </div>
                </div>
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-5 text-[9px] text-muted-foreground">NO 14 km/h</span>
              </div>
            </div>
            <div className="space-y-1.5 mt-4">
              {POLLUTION_ZONES.map(z => (
                <div key={z.zone} className="flex items-center justify-between text-xs rounded-lg bg-muted/30 px-2 py-1.5">
                  <span className="text-muted-foreground truncate">{z.zone}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono font-semibold" style={{ color: z.aqi > 200 ? "#ef4444" : "#f97316" }}>{z.aqi}</span>
                    <span className="text-[9px] text-muted-foreground">{z.level}</span>
                  </div>
                </div>
              ))}
            </div>
            <Button size="sm" variant="outline" className="w-full h-7 text-xs gap-1">
              <AlertTriangle className="size-3" /> Alerter les communautés
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* ── AI Agents Table ── */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="size-4 text-primary" /> Agents IA actifs
              <Badge variant="outline" className="text-[10px]">5 en cours</Badge>
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Agent</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Tâche en cours</TableHead>
                <TableHead>Dernière action</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {agents.map(ag => (
                <TableRow key={ag.name}>
                  <TableCell className="font-mono text-xs font-semibold">{ag.name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{ag.type}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full animate-blink-live" style={{ background: ag.statusColor, boxShadow: `0 0 5px ${ag.statusColor}88` }} />
                      <span className="text-xs">{ag.status}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs max-w-[200px] truncate">{ag.task}</TableCell>
                  <TableCell className="text-[11px] text-muted-foreground font-mono">{ag.last}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px] gap-1">
                        <Pause className="size-3" />Pause
                      </Button>
                      <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px] gap-1">
                        <Eye className="size-3" />Voir
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ── Anomaly Detection Table ── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <AlertTriangle className="size-4 text-destructive" />
            Anomalies détectées
            <span className="flex items-center gap-1 ml-1">
              <span className="size-1.5 rounded-full bg-primary animate-blink-live" />
              <span className="text-[10px] text-primary font-mono font-semibold">EN DIRECT</span>
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Région</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Détectée</TableHead>
                <TableHead>Confiance</TableHead>
                <TableHead>Sévérité</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {anomalies.map(a => {
                const s = statusBadge(a.status)
                return (
                  <TableRow key={a.id} className={a.status === "Rejeté" ? "opacity-50" : undefined}>
                    <TableCell className="font-mono text-[11px]">{a.id}</TableCell>
                    <TableCell className="text-xs">{a.region}</TableCell>
                    <TableCell className="text-xs font-medium">{a.type}</TableCell>
                    <TableCell className="text-[11px] text-muted-foreground font-mono">{a.detected.slice(-8)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <div className="w-12 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${a.confidence}%` }} />
                        </div>
                        <span className="text-[10px] font-mono">{a.confidence}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{
                        background: a.severity === "Critique" ? "#ef444422" : a.severity === "Avertissement" ? "oklch(0.75 0.15 80 / 0.15)" : "oklch(0.65 0.15 230 / 0.15)",
                        color: a.severity === "Critique" ? "#ef4444" : a.severity === "Avertissement" ? "oklch(0.75 0.15 80)" : "oklch(0.65 0.15 230)",
                      }}>
                        {a.severity}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: s.bg, color: s.color }}>{a.status}</span>
                    </TableCell>
                    <TableCell>
                      {a.status !== "Confirmé" && a.status !== "Rejeté" && (
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" className="h-6 px-2 text-[10px]" onClick={() => handleConfirmAnomaly(a.id)}>Confirmer</Button>
                          <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px]" onClick={() => handleDismissAnomaly(a.id)}>Rejeter</Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ── Generate Report ── */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-primary/15 flex items-center justify-center">
                <Sparkles className="size-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm">Générer un rapport d'intelligence</p>
                <p className="text-[11px] text-muted-foreground">Analyse par IA sur toutes les sources de données</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 flex-1">
              <Select defaultValue="amazon">
                <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="amazon">Bassin amazonien</SelectItem>
                  <SelectItem value="congo">Forêt du Congo</SelectItem>
                  <SelectItem value="sea">Asie du SE</SelectItem>
                  <SelectItem value="global">Mondial</SelectItem>
                </SelectContent>
              </Select>
              <Select defaultValue="crisis">
                <SelectTrigger className="h-8 w-44 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="crisis">Synthèse de crise</SelectItem>
                  <SelectItem value="deforest">Analyse de déforestation</SelectItem>
                  <SelectItem value="pollution">Évaluation de la pollution</SelectItem>
                  <SelectItem value="audit">Audit complet</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2">
                <Switch size="sm" defaultChecked id="aiPred" />
                <Label htmlFor="aiPred" className="text-xs cursor-pointer">Prédictions IA</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch size="sm" defaultChecked id="satImg" />
                <Label htmlFor="satImg" className="text-xs cursor-pointer">Imagerie satellite</Label>
              </div>
            </div>

            <Dialog open={reportOpen} onOpenChange={setReportOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-primary text-primary-foreground gap-2 shrink-0" onClick={() => { setReportOpen(true); handleGenerate() }}>
                  <Sparkles className="size-3.5" /> Générer le rapport
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-sm">
                    <Sparkles className="size-4 text-primary" /> Rapport d'intelligence
                  </DialogTitle>
                </DialogHeader>

                {generating && (
                  <div className="py-8 text-center space-y-4">
                    <div className="size-12 rounded-full bg-primary/15 flex items-center justify-center mx-auto">
                      <Brain className="size-6 text-primary animate-spin-slow" />
                    </div>
                    <p className="text-sm font-semibold">L'IA analyse 2 847 points de données...</p>
                    <Progress value={genProgress} className="h-2" />
                    <p className="text-[11px] text-muted-foreground">{genProgress}% terminé</p>
                  </div>
                )}

                {reportDone && (
                  <div className="space-y-3 py-2">
                    <div className="flex items-center gap-2 text-primary">
                      <CheckCircle className="size-4" />
                      <span className="text-sm font-semibold">Rapport prêt</span>
                    </div>
                    {[
                      { title: "Résumé exécutif", content: "47 incidents actifs sur 12 régions surveillées. Escalade critique détectée dans le bassin amazonien (+3 incidents en 24 h). Confiance IA : 94,7%." },
                      { title: "Principales menaces", content: "1. Expansion d'incendie en Amazonie (Pará) · 2. Rejet chimique au delta de Lagos · 3. Coupes illégales dans le bassin du Congo" },
                      { title: "Prévision IA", content: "Pic de risque incendie samedi (90/100). Taux de déforestation : 847 km² projetés sur 30 jours. Le risque d'inondation du Mékong reste élevé." },
                      { title: "Actions recommandées", content: "Déployer les unités aériennes vers la grille Amazonie B-7. Escalader la coordination Congo aux autorités RDC. Pré-positionner la réponse aux inondations dans le delta du Mékong." },
                    ].map(s => (
                      <div key={s.title} className="rounded-lg bg-muted/30 p-3">
                        <p className="text-xs font-semibold mb-1">{s.title}</p>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">{s.content}</p>
                      </div>
                    ))}
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" className="flex-1 bg-primary text-primary-foreground text-xs">Télécharger PDF</Button>
                      <Button size="sm" variant="outline" className="flex-1 text-xs">Partager avec le réseau</Button>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
