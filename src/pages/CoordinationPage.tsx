import { useState } from "react"
import { Users, MapPin, BarChart3, Activity, Radio, Camera, MessageSquare, Navigation, Battery, CheckCircle, Clock, Plus, MoreHorizontal } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

// ── Mock Data ──────────────────────────────────────────────────────────────────

const OPERATIONS = {
  planning: [
    { id: "OP-2026-091", name: "Kasserine Erosion Survey", ngo: "WWF North Africa", region: "Kasserine Highlands", priority: "High", teams: 3, volunteers: 22, progress: 12, due: "May 15", color: "#f59e0b" },
    { id: "OP-2026-092", name: "Ichkeul Drone Survey", ngo: "BirdLife Tunisia", region: "Ichkeul National Park", priority: "Medium", teams: 2, volunteers: 10, progress: 5, due: "May 20", color: "#f59e0b" },
  ],
  active: [
    { id: "OP-2026-087", name: "Operation Green Shield Kroumirie", ngo: "GreenPeace MENA", region: "Kroumirie Forest, Jendouba", priority: "Critical", teams: 4, volunteers: 88, progress: 68, due: "Apr 30", color: "#ef4444" },
    { id: "OP-2026-089", name: "Gabès Bay Watch", ngo: "WWF North Africa", region: "Gabès Gulf, Tunisia", priority: "High", teams: 5, volunteers: 47, progress: 41, due: "May 5", color: "#f59e0b" },
    { id: "OP-2026-090", name: "Bizerte Oil Response", ngo: "ReForest Now MENA", region: "Bizerte Bay, Tunisia", priority: "High", teams: 3, volunteers: 31, progress: 33, due: "May 2", color: "#f59e0b" },
  ],
  critical: [
    { id: "OP-2026-086", name: "Medjerda Flood Emergency", ngo: "ONAS Tunisia", region: "Medjerda Valley, Tunisia", priority: "Critical", teams: 8, volunteers: 124, progress: 83, due: "Apr 28", color: "#ef4444" },
    { id: "OP-2026-088", name: "Sfax Air Quality Emergency", ngo: "ANPE Tunisia", region: "Sfax Industrial Zone", priority: "Critical", teams: 6, volunteers: 58, progress: 57, due: "Apr 27", color: "#ef4444" },
  ],
  completed: [
    { id: "OP-2026-084", name: "Jendouba Fire Suppress", ngo: "Direction Générale des Forêts", region: "Kroumirie Forest, Jendouba", priority: "High", teams: 5, volunteers: 96, progress: 100, due: "Apr 22", color: "#22c55e" },
    { id: "OP-2026-085", name: "Tunis AQI Response", ngo: "OceanWatch MENA", region: "Greater Tunis Metro", priority: "Medium", teams: 3, volunteers: 28, progress: 100, due: "Apr 24", color: "#22c55e" },
  ],
}

const TEAMS = [
  { name: "Kroumirie Forest Rangers", lead: "Karim Benhassen", region: "Jendouba", status: "Deployed", members: 8, assignment: "Fire perimeter mapping — OP-2026-087", initials: "KF" },
  { name: "Gabès Environmental Guard", lead: "Sana Hamrouni", region: "Gabès", status: "Deployed", members: 10, assignment: "Effluent source documentation", initials: "GE" },
  { name: "Medjerda Flood Unit", lead: "Fawzi Khedher", region: "Medjerda Valley", status: "Deployed", members: 12, assignment: "Evacuation coordination — OP-2026-086", initials: "MF" },
  { name: "Cap Bon Survey Crew", lead: "Radhia Mansour", region: "Cap Bon, Nabeul", status: "Standby", members: 5, assignment: "Awaiting drone deployment", initials: "CB" },
  { name: "Tunis Air Quality Team", lead: "Mehdi Trabelsi", region: "Tunis", status: "Standby", members: 4, assignment: "AQI monitoring network", initials: "TA" },
  { name: "Sfax Industrial Monitor", lead: "Leila Ben Ali", region: "Sfax", status: "Off-duty", members: 3, assignment: "Rest cycle — returns Apr 28", initials: "SI" },
]

const DRONES = [
  { id: "DRN-047", model: "DJI Matrice 350", status: "Airborne", battery: 72, altitude: "847m", speed: "14 km/h", mission: "Kroumirie Grid B-7 thermal scan", lat: "36.50", lng: "8.78" },
  { id: "DRN-051", model: "Autel EVO II Pro", status: "Airborne", battery: 58, altitude: "620m", speed: "11 km/h", mission: "Tabarka deforestation documentation", lat: "36.95", lng: "8.76" },
  { id: "DRN-039", model: "DJI Phantom 4 RTK", status: "Airborne", battery: 31, altitude: "410m", speed: "8 km/h", mission: "Medjerda flood zone mapping", lat: "36.90", lng: "9.97" },
  { id: "DRN-055", model: "senseFly eBee X", status: "Charging", battery: 15, altitude: "—", speed: "—", mission: "Ready for Gabès deployment", lat: "33.88", lng: "9.88" },
  { id: "DRN-062", model: "Wingtra WingtraOne", status: "Standby", battery: 100, altitude: "—", speed: "—", mission: "Kasserine survey — on hold", lat: "35.17", lng: "8.83" },
  { id: "DRN-044", model: "DJI Agras T40", status: "Maintenance", battery: 0, altitude: "—", speed: "—", mission: "Sensor calibration — ETA 4h", lat: "—", lng: "—" },
]

const VOLUNTEERS = [
  { name: "Aymen Belkadhi", initials: "AB", skills: ["Forest Ranger", "First Aid"], region: "Jendouba", status: "Active" },
  { name: "Nour Khadraoui", initials: "NK", skills: ["Drone Pilot", "GIS Mapping"], region: "Tunis", status: "Active" },
  { name: "Houssem Gharbi", initials: "HG", skills: ["Marine Biologist", "SCUBA"], region: "Djerba", status: "Standby" },
  { name: "Fatma Zghal", initials: "FZ", skills: ["Emergency Medic", "HF Radio"], region: "Sfax", status: "Active" },
  { name: "Malek Jouini", initials: "MJ", skills: ["Climate Scientist", "SAR Ops"], region: "Kasserine", status: "Standby" },
  { name: "Rim Saadaoui", initials: "RS", skills: ["Fire Fighter", "Drone Pilot"], region: "Tabarka", status: "Off-duty" },
]

const COLUMN_CONFIG = [
  { key: "planning" as const, label: "Planning", accent: "#f59e0b" },
  { key: "active" as const, label: "Active", accent: "#22c55e" },
  { key: "critical" as const, label: "Critical", accent: "#ef4444" },
  { key: "completed" as const, label: "Completed", accent: "#6b7280" },
]

const statusDot = (s: string) => s === "Deployed" ? "#22c55e" : s === "Standby" ? "#f59e0b" : "#6b7280"
const droneStatusConfig = (s: string) => ({
  Airborne: { color: "#22c55e", bg: "oklch(0.6731 0.1624 144.2083 / 0.15)" },
  Charging: { color: "#f59e0b", bg: "oklch(0.75 0.15 80 / 0.15)" },
  Standby: { color: "#3b82f6", bg: "oklch(0.65 0.15 230 / 0.15)" },
  Maintenance: { color: "#ef4444", bg: "oklch(0.5386 0.1937 26.7249 / 0.15)" },
}[s] ?? { color: "#6b7280", bg: "#6b728022" })

// ── Component ──────────────────────────────────────────────────────────────────

export default function CoordinationPage() {
  const [toast, setToast] = useState<string | null>(null)
  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  return (
    <div className="p-6 space-y-6">

      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg shadow-xl text-sm font-medium animate-fade-in-up">
          <CheckCircle className="size-4" /> {toast}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Active Operations", val: 8, icon: Activity, color: "#22c55e" },
          { label: "Teams Deployed", val: 15, icon: Users, color: "oklch(0.65 0.15 230)" },
          { label: "Drones Airborne", val: 3, icon: Radio, color: "#f97316" },
          { label: "Volunteers Mobilized", val: 247, icon: CheckCircle, color: "#a16207" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="pt-4 flex items-center gap-3">
              <div className="size-9 rounded-lg flex items-center justify-center" style={{ background: s.color + "22" }}>
                <s.icon className="size-4" style={{ color: s.color }} />
              </div>
              <div>
                <p className="text-2xl font-bold font-sans" style={{ color: s.color }}>{s.val}</p>
                <p className="text-[11px] text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Kanban Board */}
      <div>
        <h2 className="text-sm font-semibold mb-3 flex items-center gap-2"><BarChart3 className="size-4 text-primary" />Operations Board</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {COLUMN_CONFIG.map(col => (
            <div key={col.key} className="space-y-2">
              <div className="flex items-center gap-2 px-1">
                <span className="size-2 rounded-full" style={{ background: col.accent }} />
                <span className="text-xs font-semibold">{col.label}</span>
                <span className="text-[10px] text-muted-foreground ml-auto">{OPERATIONS[col.key].length}</span>
              </div>
              <div className="space-y-2">
                {OPERATIONS[col.key].map(op => (
                  <Card key={op.id} className="cursor-default hover:ring-primary/30 transition-all">
                    <CardContent className="p-3 space-y-2">
                      <div className="flex items-start justify-between gap-1">
                        <div>
                          <p className="text-xs font-semibold leading-tight">{op.name}</p>
                          <p className="text-[10px] text-muted-foreground font-mono">{op.id}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="size-5 shrink-0"><MoreHorizontal className="size-3" /></Button>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        <Badge variant="outline" className="text-[9px] h-4 px-1">{op.ngo}</Badge>
                        <span className="text-[9px] px-1.5 py-px rounded-full font-semibold" style={{ background: op.color + "22", color: op.color }}>{op.priority}</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1"><MapPin className="size-2.5" />{op.region}</p>
                      <div>
                        <div className="flex justify-between text-[9px] mb-1">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-mono font-semibold">{op.progress}%</span>
                        </div>
                        <Progress value={op.progress} className="h-1" />
                      </div>
                      <div className="flex items-center justify-between text-[9px] text-muted-foreground">
                        <span><Users className="size-2.5 inline mr-0.5" />{op.teams} teams · {op.volunteers} vol.</span>
                        <span><Clock className="size-2.5 inline mr-0.5" />{op.due}</span>
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" className="flex-1 h-6 text-[10px]">View</Button>
                        <Button size="sm" variant="outline" className="flex-1 h-6 text-[10px]">Update</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Teams + Drones */}
      <div className="grid lg:grid-cols-2 gap-4">

        {/* Teams Panel */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Users className="size-4 text-primary" /> Field Teams
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-0">
              {TEAMS.map((team, i) => (
                <div key={team.name} className={`flex items-center gap-3 p-3 hover:bg-muted/30 transition-all ${i !== TEAMS.length - 1 ? "border-b border-border/30" : ""}`}>
                  <Avatar size="sm">
                    <AvatarFallback className="text-[10px] bg-primary/15 text-primary">{team.initials}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold truncate">{team.name}</p>
                      <span className="size-1.5 rounded-full shrink-0" style={{ background: statusDot(team.status) }} />
                      <span className="text-[10px] text-muted-foreground shrink-0">{team.status}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground"><MapPin className="size-2.5 inline mr-0.5" />{team.region} · {team.members} members</p>
                    <p className="text-[10px] text-muted-foreground truncate">{team.assignment}</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px] gap-1">
                          <MessageSquare className="size-3" />Contact
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-sm">
                        <DialogHeader>
                          <DialogTitle className="text-sm">Contact — {team.name}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-3 mt-2">
                          <div className="rounded-lg bg-muted/40 p-3 space-y-2">
                            {[`Lead: ${team.lead}`, "Status: Deployed in field", `Region: ${team.region}`].map(m => (
                              <div key={m} className="bg-primary/10 rounded-lg p-2 text-xs text-right">{m}</div>
                            ))}
                            <div className="bg-muted rounded-lg p-2 text-xs">Roger that. Team is in position.</div>
                            <div className="bg-muted rounded-lg p-2 text-xs">Requesting resupply at grid B-4.</div>
                          </div>
                          <div className="flex gap-2">
                            <Input className="flex-1 h-8 text-xs" placeholder="Type message..." />
                            <Button size="sm" className="h-8 text-xs bg-primary text-primary-foreground">Send</Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px]" onClick={() => showToast("Team reassignment opened")}>Reassign</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Drone Fleet */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Radio className="size-4 text-primary" />
              Drone Fleet — Live Tracking
              <span className="flex items-center gap-1 ml-1">
                <span className="size-1.5 rounded-full bg-primary animate-blink-live" />
                <span className="text-[10px] text-primary font-mono font-semibold">LIVE</span>
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {DRONES.map(drone => {
                const sc = droneStatusConfig(drone.status)
                const isAirborne = drone.status === "Airborne"
                return (
                  <div key={drone.id} className="rounded-xl bg-muted/30 p-3 space-y-2 hover:bg-muted/50 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-bold">{drone.id}</span>
                      <span className="text-[9px] font-semibold px-1.5 py-px rounded-full" style={{ background: sc.bg, color: sc.color }}>{drone.status}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">{drone.model}</p>

                    {isAirborne && (
                      <div className="flex justify-center py-1">
                        <div className="relative size-12">
                          <div className="absolute inset-0 rounded-full border border-primary/20" />
                          <div className="absolute inset-2 rounded-full border border-primary/15" />
                          <div className="absolute inset-4 rounded-full border border-primary/10" />
                          <div
                            className="absolute inset-0 rounded-full overflow-hidden"
                            style={{
                              background: `conic-gradient(from 0deg, oklch(0.6731 0.1624 144.2083 / 0.25) 0deg, transparent 60deg)`,
                              animation: "radar-sweep 3s linear infinite",
                            }}
                          />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Navigation className="size-3 text-primary" />
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="space-y-1 text-[10px] text-muted-foreground">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1"><Battery className="size-2.5" />Battery</span>
                        <span className="font-mono font-semibold" style={{ color: drone.battery < 30 ? "#ef4444" : "inherit" }}>{drone.battery}%</span>
                      </div>
                      {isAirborne && (
                        <>
                          <div className="flex justify-between"><span>Altitude</span><span className="font-mono">{drone.altitude}</span></div>
                          <div className="flex justify-between"><span>Speed</span><span className="font-mono">{drone.speed}</span></div>
                        </>
                      )}
                      <p className="truncate text-[9px]">{drone.mission}</p>
                    </div>

                    <div className="flex gap-1">
                      {isAirborne ? (
                        <Button size="sm" variant="outline" className="flex-1 h-6 text-[9px]" onClick={() => showToast(`${drone.id} recall initiated`)}>Recall</Button>
                      ) : drone.status === "Standby" ? (
                        <Button size="sm" className="flex-1 h-6 text-[9px] bg-primary text-primary-foreground" onClick={() => showToast(`${drone.id} deploying...`)}>Deploy</Button>
                      ) : (
                        <Button size="sm" variant="ghost" className="flex-1 h-6 text-[9px]" disabled>Unavailable</Button>
                      )}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="ghost" className="h-6 px-2 text-[9px] gap-0.5">
                            <Camera className="size-2.5" />Feed
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle className="text-sm">Live Feed — {drone.id}</DialogTitle>
                          </DialogHeader>
                          <div className="relative rounded-lg overflow-hidden aspect-video bg-zinc-900 flex items-center justify-center">
                            <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "repeating-linear-gradient(0deg, white 0, white 1px, transparent 1px, transparent 8px), repeating-linear-gradient(90deg, white 0, white 1px, transparent 1px, transparent 8px)" }} />
                            <div className="text-center z-10">
                              <Camera className="size-8 text-white/40 mx-auto mb-2" />
                              <p className="text-white/60 text-xs">Live Camera Feed</p>
                              <p className="text-white/40 text-[10px] font-mono">{drone.id} · {drone.altitude !== "—" ? drone.altitude : "Ground"}</p>
                            </div>
                            {isAirborne && (
                              <div className="absolute top-2 left-2 flex items-center gap-1.5">
                                <span className="size-1.5 rounded-full bg-red-500 animate-blink-live" />
                                <span className="text-[9px] text-white/80 font-mono font-semibold">LIVE</span>
                              </div>
                            )}
                            <div className="absolute bottom-2 right-2 text-[9px] text-white/40 font-mono">
                              {drone.lat !== "—" ? `${drone.lat}° ${drone.lng}°` : "GPS unavailable"}
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Volunteer Network */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2">
              <Users className="size-4 text-primary" /> Volunteer Network
            </CardTitle>
            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm" className="h-8 text-xs gap-1 bg-primary text-primary-foreground">
                  <MessageSquare className="size-3.5" /> Send Bulletin
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-sm">Broadcast to All Volunteers</DialogTitle>
                </DialogHeader>
                <div className="space-y-3 mt-2">
                  <div>
                    <Label className="text-xs mb-1 block">Subject</Label>
                    <Input className="h-8 text-xs" placeholder="Urgent: New deployment briefing" />
                  </div>
                  <div>
                    <Label className="text-xs mb-1 block">Message</Label>
                    <Textarea className="text-xs h-28 resize-none" placeholder="Type your bulletin message to all 247 registered volunteers..." />
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1 bg-primary text-primary-foreground text-xs">Send to All (247)</Button>
                    <Button size="sm" variant="outline" className="text-xs">Preview</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4 p-3 rounded-xl bg-muted/30">
            {[
              { label: "Registered", val: "247" },
              { label: "Active This Month", val: "89" },
              { label: "On Standby Today", val: "14" },
            ].map(s => (
              <div key={s.label} className="text-center">
                <p className="text-xl font-bold text-primary">{s.val}</p>
                <p className="text-[10px] text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Volunteer</TableHead>
                <TableHead>Skills</TableHead>
                <TableHead>Region</TableHead>
                <TableHead>Availability</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {VOLUNTEERS.map(v => (
                <TableRow key={v.name}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar size="sm">
                        <AvatarFallback className="text-[10px] bg-primary/15 text-primary">{v.initials}</AvatarFallback>
                      </Avatar>
                      <span className="text-xs font-medium">{v.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {v.skills.map(s => <Badge key={s} variant="secondary" className="text-[9px] h-4 px-1.5">{s}</Badge>)}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{v.region}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <span className="size-1.5 rounded-full" style={{ background: statusDot(v.status) }} />
                      <span className="text-xs">{v.status}</span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
