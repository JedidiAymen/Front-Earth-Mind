import { useState, useEffect } from "react"
import {
  Flame, Trash2, TreePine, Droplets, Bird, AlertCircle,
  MapPin, Upload, CheckCircle, FileText, Clock, ChevronRight,
  ChevronLeft, Camera, Eye, EyeOff, X, Plus,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"

// ─── Mock data ───────────────────────────────────────────────────────────────
const INCIDENT_TYPES = [
  { id: "wildfire", label: "Wildfire", icon: Flame, color: "#ef4444", bg: "#ef444422" },
  { id: "dumping", label: "Illegal Dumping", icon: Trash2, color: "#f97316", bg: "#f9731622" },
  { id: "deforestation", label: "Deforestation", icon: TreePine, color: "#a16207", bg: "#a1620722" },
  { id: "water", label: "Water Pollution", icon: Droplets, color: "oklch(0.65 0.15 230)", bg: "oklch(0.65 0.15 230 / 0.13)" },
  { id: "wildlife", label: "Wildlife Threat", icon: Bird, color: "oklch(0.6731 0.1624 144.2083)", bg: "oklch(0.6731 0.1624 144.2083 / 0.13)" },
  { id: "other", label: "Other", icon: AlertCircle, color: "#6b7280", bg: "#6b728022" },
]

const SEVERITY_LEVELS = [
  { id: "low", label: "Low", desc: "Minor concern, no immediate danger", color: "oklch(0.6731 0.1624 144.2083)" },
  { id: "medium", label: "Medium", desc: "Moderate impact, monitoring needed", color: "oklch(0.75 0.15 80)" },
  { id: "high", label: "High", desc: "Significant damage, response needed soon", color: "#f97316" },
  { id: "critical", label: "Critical", desc: "Immediate threat, urgent response required", color: "#ef4444" },
]

const COMMUNITY_REPORTS = [
  { type: "wildfire", icon: Flame, color: "#ef4444", location: "Kroumirie Forest, Jendouba", ago: "4 min ago", status: "Verified", id: "RPT-2026-8841" },
  { type: "water", icon: Droplets, color: "oklch(0.65 0.15 230)", location: "Gabès Gulf, Tunisia", ago: "12 min ago", status: "Pending", id: "RPT-2026-8840" },
  { type: "deforestation", icon: TreePine, color: "#a16207", location: "Tabarka Cork Oak Reserve", ago: "31 min ago", status: "Verified", id: "RPT-2026-8839" },
  { type: "dumping", icon: Trash2, color: "#f97316", location: "Sfax Coastal Zone, Tunisia", ago: "1 hr ago", status: "Escalated", id: "RPT-2026-8838" },
  { type: "wildlife", icon: Bird, color: "oklch(0.6731 0.1624 144.2083)", location: "Ichkeul National Park, Bizerte", ago: "2 hr ago", status: "Pending", id: "RPT-2026-8837" },
  { type: "other", icon: AlertCircle, color: "#6b7280", location: "Cap Bon Peninsula, Nabeul", ago: "3 hr ago", status: "Verified", id: "RPT-2026-8836" },
]

const STATUS_COLORS: Record<string, string> = {
  Verified: "oklch(0.6731 0.1624 144.2083)",
  Pending: "oklch(0.75 0.15 80)",
  Escalated: "#ef4444",
}

const MOCK_PHOTOS = [
  { id: 1, label: "IMG_4821.jpg", color: "oklch(0.35 0.07 160)" },
  { id: 2, label: "IMG_4822.jpg", color: "oklch(0.32 0.06 200)" },
]

const TUNISIA_LOCATIONS = [
  "Kroumirie Forest, Jendouba", "Gabès Gulf, Tunisia", "Ichkeul National Park, Bizerte",
  "Medjerda Valley, Béja", "Sfax Industrial Coast, Tunisia",
]

// ─── Live badge ───────────────────────────────────────────────────────────────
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

// ─── Step indicator ───────────────────────────────────────────────────────────
function StepIndicator({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex items-center gap-2 mb-6">
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className="flex items-center gap-2">
          <div
            className="flex size-7 items-center justify-center rounded-full text-xs font-bold transition-all duration-300"
            style={{
              background: i < step ? "oklch(0.6731 0.1624 144.2083)" : i === step ? "oklch(0.6731 0.1624 144.2083 / 0.2)" : "var(--muted)",
              color: i < step ? "var(--primary-foreground)" : i === step ? "oklch(0.6731 0.1624 144.2083)" : "var(--muted-foreground)",
              border: i === step ? "2px solid oklch(0.6731 0.1624 144.2083)" : "none",
            }}
          >
            {i < step ? "✓" : i + 1}
          </div>
          {i < total - 1 && (
            <div
              className="h-0.5 w-12 rounded-full transition-all duration-500"
              style={{ background: i < step ? "oklch(0.6731 0.1624 144.2083)" : "var(--border)" }}
            />
          )}
        </div>
      ))}
      <span className="ml-2 text-xs text-muted-foreground font-mono">
        Step {step + 1} of {total}
      </span>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CitizenReportPage() {
  const [step, setStep] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [communityReports, setCommunityReports] = useState(COMMUNITY_REPORTS)

  const [incidentType, setIncidentType] = useState<string | null>(null)
  const [severity, setSeverity] = useState<string | null>(null)
  const [description, setDescription] = useState("")
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [locationText, setLocationText] = useState("")
  const [coords, setCoords] = useState<{ lat: string; lng: string } | null>(null)
  const [landmark, setLandmark] = useState("")
  const [photos, setPhotos] = useState<typeof MOCK_PHOTOS>([])
  const [anonymous, setAnonymous] = useState(false)
  const [reporterName, setReporterName] = useState("")
  const [reporterEmail, setReporterEmail] = useState("")
  const [reporterOrg, setReporterOrg] = useState("")
  const [confirmed, setConfirmed] = useState(false)
  const [pinClicked, setPinClicked] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      const randomTypes = ["wildfire", "water", "deforestation", "dumping", "wildlife"]
      const randomType = randomTypes[Math.floor(Math.random() * randomTypes.length)]
      const typeObj = INCIDENT_TYPES.find(t => t.id === randomType)!
      const newReport = {
        type: randomType,
        icon: typeObj.icon,
        color: typeObj.color,
        location: TUNISIA_LOCATIONS[Math.floor(Math.random() * TUNISIA_LOCATIONS.length)],
        ago: "Just now",
        status: "Pending",
        id: `RPT-2026-${8842 + Math.floor(Math.random() * 100)}`,
      }
      setCommunityReports(prev => [newReport, ...prev.slice(0, 5)])
    }, 8000)
    return () => clearInterval(interval)
  }, [])

  const handleMapClick = () => {
    if (!pinClicked) {
      setPinClicked(true)
      setCoords({
        lat: (36.8 + (Math.random() - 0.5) * 4).toFixed(4),
        lng: (9.5 + (Math.random() - 0.5) * 3).toFixed(4),
      })
    }
  }

  const handlePhotoUpload = () => {
    if (photos.length < 4) {
      const newPhoto = {
        id: Date.now(),
        label: `IMG_${4820 + photos.length + 1}.jpg`,
        color: ["oklch(0.35 0.07 160)", "oklch(0.32 0.06 200)", "oklch(0.30 0.06 144)", "oklch(0.33 0.05 180)"][photos.length % 4],
      }
      setPhotos(prev => [...prev, newPhoto])
    }
  }

  const handleSubmit = () => setSubmitted(true)

  if (submitted) {
    return (
      <div className="flex min-h-full">
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="max-w-md w-full text-center">
            <div
              className="size-20 rounded-full flex items-center justify-center mx-auto mb-6 animate-fade-in-up"
              style={{ background: "oklch(0.6731 0.1624 144.2083 / 0.15)" }}
            >
              <CheckCircle className="size-10 text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-2 text-foreground">Report Submitted!</h2>
            <p className="text-muted-foreground mb-6">
              An NGO coordinator will review your report within 2 hours.
            </p>

            <div className="rounded-xl p-5 text-left mb-6 ring-1 ring-border bg-card">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-muted-foreground">Report ID</span>
                <span className="font-mono text-sm font-semibold text-primary">RPT-2026-8847</span>
              </div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-muted-foreground">Status</span>
                <Badge style={{ background: "oklch(0.75 0.15 80 / 0.2)", color: "oklch(0.75 0.15 80)", border: "1px solid oklch(0.75 0.15 80 / 0.3)" }}>
                  Under Review
                </Badge>
              </div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-muted-foreground">Expected Review</span>
                <span className="text-sm font-medium">Within 2 hours</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Type</span>
                <span className="text-sm capitalize">{incidentType || "Wildfire"}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Button variant="outline" className="w-full text-sm" onClick={() => { }}>
                Track your report →
              </Button>
              <Button
                className="w-full text-sm bg-primary text-primary-foreground"
                onClick={() => {
                  setSubmitted(false); setStep(0); setIncidentType(null); setSeverity(null)
                  setDescription(""); setPhotos([]); setConfirmed(false); setPinClicked(false); setCoords(null)
                }}
              >
                Submit another report
              </Button>
            </div>
          </div>
        </div>
        <div className="w-80 border-l border-border/50 p-4 overflow-y-auto">
          <CommunityFeed reports={communityReports} />
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-full">
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="size-10 rounded-xl bg-primary/15 flex items-center justify-center">
              <FileText className="size-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Submit Field Report</h1>
              <p className="text-sm text-muted-foreground">Help protect the environment. Your report goes directly to NGO response teams.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <Badge
              variant="outline"
              className="text-xs gap-1.5"
              style={{ color: "oklch(0.6731 0.1624 144.2083)", borderColor: "oklch(0.6731 0.1624 144.2083 / 0.4)" }}
            >
              <Clock className="size-3" />
              Reports reviewed within 2 hours
            </Badge>
            <Badge variant="outline" className="text-xs">Anonymous submission supported</Badge>
          </div>
        </div>

        <Card>
          <CardContent className="pt-6">
            <StepIndicator step={step} total={3} />

            {/* STEP 1 — Incident Details */}
            {step === 0 && (
              <div className="space-y-6 animate-fade-in-up">
                <div>
                  <Label className="text-sm font-semibold mb-3 block">Incident Type *</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {INCIDENT_TYPES.map((type) => (
                      <button
                        key={type.id}
                        onClick={() => setIncidentType(type.id)}
                        className="flex flex-col items-center gap-2 rounded-xl p-4 border-2 transition-all duration-200 hover:scale-[1.02]"
                        style={{
                          borderColor: incidentType === type.id ? type.color : "var(--border)",
                          background: incidentType === type.id ? type.bg : "transparent",
                        }}
                      >
                        <div className="size-10 rounded-lg flex items-center justify-center" style={{ background: type.bg }}>
                          <type.icon className="size-5" style={{ color: type.color }} />
                        </div>
                        <span className="text-xs font-medium text-center leading-tight">{type.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-semibold mb-3 block">Severity Level *</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {SEVERITY_LEVELS.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setSeverity(s.id)}
                        className="flex flex-col items-start gap-1 rounded-xl p-4 border-2 text-left transition-all duration-200"
                        style={{
                          borderColor: severity === s.id ? s.color : "var(--border)",
                          background: severity === s.id ? s.color + "15" : "transparent",
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <div className="size-2.5 rounded-full" style={{ background: s.color }} />
                          <span className="text-sm font-semibold">{s.label}</span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-snug">{s.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="desc" className="text-sm font-semibold mb-2 block">Description *</Label>
                  <Textarea
                    id="desc"
                    placeholder="Describe what you observed — size of area affected, visible damage, sounds, smells, wildlife behavior..."
                    className="min-h-28 resize-none text-sm"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground mt-1">{description.length}/500 characters</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-semibold mb-2 block">Date Observed *</Label>
                    <Input type="date" className="text-sm" value={date} onChange={e => setDate(e.target.value)} />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold mb-2 block">Time Observed</Label>
                    <Input type="time" className="text-sm" value={time} onChange={e => setTime(e.target.value)} />
                  </div>
                </div>

                <Button
                  className="w-full bg-primary text-primary-foreground gap-2"
                  disabled={!incidentType || !severity || description.length < 10}
                  onClick={() => setStep(1)}
                >
                  Continue to Location
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            )}

            {/* STEP 2 — Location */}
            {step === 1 && (
              <div className="space-y-5 animate-fade-in-up">
                <div>
                  <Label className="text-sm font-semibold mb-2 block">Location *</Label>
                  <div className="relative">
                    <MapPin className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                      placeholder="Enter address, region name, or GPS coordinates..."
                      className="pl-9 text-sm"
                      value={locationText}
                      onChange={e => setLocationText(e.target.value)}
                    />
                  </div>
                </div>

                {/* Mock map — Tunisia-focused */}
                <div>
                  <Label className="text-sm font-semibold mb-2 block">Pin Location on Map</Label>
                  <div
                    className="relative rounded-xl overflow-hidden cursor-crosshair select-none"
                    style={{
                      height: 240,
                      background: `
                        radial-gradient(ellipse at 48% 40%, oklch(0.28 0.05 160) 0%, transparent 45%),
                        radial-gradient(ellipse at 52% 60%, oklch(0.25 0.04 200) 0%, transparent 40%),
                        radial-gradient(ellipse at 44% 55%, oklch(0.22 0.04 150) 0%, transparent 40%),
                        oklch(0.20 0.03 150)
                      `,
                    }}
                    onClick={handleMapClick}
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
                    {/* Tunisia silhouette hint */}
                    <div className="absolute inset-0 opacity-25">
                      <div className="absolute rounded-xl" style={{ top: "20%", left: "43%", width: 48, height: 80, background: "oklch(0.4 0.06 144)" }} />
                      <div className="absolute rounded-lg" style={{ top: "58%", left: "45%", width: 32, height: 35, background: "oklch(0.4 0.06 144)" }} />
                    </div>
                    {/* Mediterranean labels */}
                    <span className="absolute top-3 left-3 text-[9px] text-white/30 font-mono">Mediterranean Sea</span>
                    <span className="absolute bottom-3 right-3 text-[9px] text-white/30 font-mono">Sahara Desert</span>
                    <span className="absolute top-1/3 left-1/2 -translate-x-1/2 text-[9px] text-white/25 font-mono">Tunisia</span>

                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full">
                      <MapPin
                        className="size-8 drop-shadow-lg transition-all"
                        style={{ color: pinClicked ? "#ef4444" : "oklch(0.6731 0.1624 144.2083)" }}
                      />
                      {pinClicked && (
                        <div
                          className="absolute -bottom-1 left-1/2 -translate-x-1/2 size-2 rounded-full animate-pulse-ring"
                          style={{ background: "#ef4444" }}
                        />
                      )}
                    </div>

                    {!pinClicked && (
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-sm">
                        <p className="text-xs text-white/80">Click on map to set location</p>
                      </div>
                    )}
                  </div>

                  {coords && (
                    <div className="mt-2 flex items-center gap-3 px-3 py-2 rounded-lg bg-muted/50 font-mono text-xs">
                      <MapPin className="size-3.5 text-primary shrink-0" />
                      <span className="text-muted-foreground">Lat:</span>
                      <span className="text-foreground">{coords.lat}</span>
                      <span className="text-muted-foreground ml-2">Lng:</span>
                      <span className="text-foreground">{coords.lng}</span>
                    </div>
                  )}
                </div>

                <div>
                  <Label className="text-sm font-semibold mb-2 block">Landmark / Additional Notes</Label>
                  <Textarea
                    placeholder="Nearest road, village, or landmark to help teams locate the site..."
                    className="min-h-20 resize-none text-sm"
                    value={landmark}
                    onChange={e => setLandmark(e.target.value)}
                  />
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" className="gap-2" onClick={() => setStep(0)}>
                    <ChevronLeft className="size-4" /> Back
                  </Button>
                  <Button
                    className="flex-1 bg-primary text-primary-foreground gap-2"
                    disabled={!pinClicked && locationText.length < 3}
                    onClick={() => setStep(2)}
                  >
                    Continue to Evidence
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 3 — Evidence & Submit */}
            {step === 2 && (
              <div className="space-y-6 animate-fade-in-up">
                <div>
                  <Label className="text-sm font-semibold mb-2 block">Photos</Label>
                  <div
                    className="rounded-xl border-2 border-dashed p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
                    style={{ borderColor: "var(--border)" }}
                    onClick={handlePhotoUpload}
                  >
                    <Camera className="size-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm font-medium">Drag photos here or click to upload</p>
                    <p className="text-xs text-muted-foreground mt-1">JPG, PNG, HEIC — max 10MB each</p>
                  </div>

                  {photos.length > 0 && (
                    <div className="flex gap-3 mt-3 flex-wrap">
                      {photos.map(photo => (
                        <div key={photo.id} className="relative rounded-lg overflow-hidden flex-shrink-0 group" style={{ width: 80, height: 80 }}>
                          <div className="w-full h-full" style={{ background: photo.color }} />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <X className="size-4 text-white cursor-pointer" onClick={() => setPhotos(prev => prev.filter(p => p.id !== photo.id))} />
                          </div>
                          <div className="absolute bottom-0 left-0 right-0 px-1 py-0.5 bg-black/60">
                            <p className="text-[9px] text-white truncate">{photo.label}</p>
                          </div>
                        </div>
                      ))}
                      {photos.length < 4 && (
                        <button
                          className="rounded-lg border-2 border-dashed flex items-center justify-center hover:border-primary/50 transition-colors"
                          style={{ width: 80, height: 80, borderColor: "var(--border)" }}
                          onClick={handlePhotoUpload}
                        >
                          <Plus className="size-5 text-muted-foreground" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <Label className="text-sm font-semibold mb-2 block">Video (optional)</Label>
                  <div
                    className="rounded-xl border-2 border-dashed p-4 text-center cursor-pointer hover:border-primary/50 transition-colors flex items-center justify-center gap-3"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <Upload className="size-5 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Upload video — MP4, MOV, max 100MB</span>
                  </div>
                </div>

                <Separator />

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Label className="text-sm font-semibold">Reporter Information (Optional)</Label>
                    <div className="flex items-center gap-2">
                      <Label htmlFor="anon" className="text-xs text-muted-foreground">
                        {anonymous ? <Eye className="size-3 inline mr-1" /> : <EyeOff className="size-3 inline mr-1" />}
                        Report Anonymously
                      </Label>
                      <Switch id="anon" checked={anonymous} onCheckedChange={setAnonymous} />
                    </div>
                  </div>

                  {!anonymous && (
                    <div className="space-y-3 animate-fade-in-up">
                      <Input placeholder="Full Name" className="text-sm" value={reporterName} onChange={e => setReporterName(e.target.value)} />
                      <Input placeholder="Email address" type="email" className="text-sm" value={reporterEmail} onChange={e => setReporterEmail(e.target.value)} />
                      <Input placeholder="Organization (optional)" className="text-sm" value={reporterOrg} onChange={e => setReporterOrg(e.target.value)} />
                    </div>
                  )}

                  {anonymous && (
                    <div className="rounded-lg bg-muted/50 px-4 py-3 text-xs text-muted-foreground">
                      Your identity will not be stored. The report content and location will still be shared with NGO coordinators.
                    </div>
                  )}
                </div>

                <div className="flex items-start gap-3 rounded-xl p-4 bg-muted/30 border border-border">
                  <Checkbox id="confirm" checked={confirmed} onCheckedChange={(v) => setConfirmed(!!v)} className="mt-0.5" />
                  <Label htmlFor="confirm" className="text-sm leading-snug cursor-pointer">
                    I confirm this report is accurate to the best of my knowledge and I have the right to submit this information. I understand false reports may delay genuine emergency responses.
                  </Label>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" className="gap-2" onClick={() => setStep(1)}>
                    <ChevronLeft className="size-4" /> Back
                  </Button>
                  <Button
                    className="flex-1 bg-primary text-primary-foreground gap-2"
                    disabled={!confirmed}
                    onClick={handleSubmit}
                  >
                    Submit Report
                    <CheckCircle className="size-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="w-80 border-l border-border/50 p-4 overflow-y-auto">
        <CommunityFeed reports={communityReports} />
      </div>
    </div>
  )
}

function CommunityFeed({ reports }: { reports: typeof COMMUNITY_REPORTS }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold">Community Reports</h3>
        <LiveDot />
      </div>
      <div className="mb-3 rounded-lg bg-primary/10 px-3 py-2 text-center">
        <p className="text-xs text-primary font-semibold">47 reports submitted today</p>
      </div>
      <div className="space-y-2">
        {reports.map((r, i) => (
          <div key={r.id + i} className="rounded-xl p-3 bg-card ring-1 ring-border/50 hover:ring-border transition-all animate-fade-in-up">
            <div className="flex items-start gap-3">
              <div className="size-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: r.color + "22" }}>
                <r.icon className="size-4" style={{ color: r.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span
                    className="text-[10px] font-semibold rounded px-1.5 py-0.5"
                    style={{ background: (STATUS_COLORS[r.status] || "#666") + "22", color: STATUS_COLORS[r.status] || "#666" }}
                  >
                    {r.status}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{r.ago}</span>
                </div>
                <p className="text-xs font-medium truncate">{r.location}</p>
                <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{r.id}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
