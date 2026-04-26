import { useState } from "react"
import {
  Settings, Bell, Globe, Users, Key, Database,
  Check, Copy, Plus, Trash2, Edit, Eye, EyeOff,
  Mail, MessageSquare, Phone, Zap, RefreshCw,
  Shield, BarChart3, ChevronRight,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import { useTheme } from "@/components/theme-provider"

// ─── Mock data ───────────────────────────────────────────────────────────────
const TEAM_MEMBERS = [
  { initials: "KB", name: "Karim Benhassen", email: "k.benhassen@earthmind.tn", role: "Admin", region: "Jendouba", lastActive: "2 min ago", color: "oklch(0.6731 0.1624 144.2083)" },
  { initials: "SH", name: "Sana Hamrouni", email: "s.hamrouni@earthmind.tn", role: "Coordinator", region: "Gabès", lastActive: "1 hr ago", color: "oklch(0.65 0.15 230)" },
  { initials: "FK", name: "Fawzi Khedher", email: "f.khedher@earthmind.tn", role: "Analyst", region: "Medjerda", lastActive: "3 hr ago", color: "oklch(0.75 0.15 80)" },
  { initials: "RM", name: "Radhia Mansour", email: "r.mansour@earthmind.tn", role: "Coordinator", region: "Cap Bon", lastActive: "Yesterday", color: "#f97316" },
  { initials: "MT", name: "Mehdi Trabelsi", email: "m.trabelsi@earthmind.tn", role: "Viewer", region: "Tunis", lastActive: "2 days ago", color: "#a16207" },
  { initials: "LB", name: "Leila Ben Ali", email: "l.benali@wwf.org", role: "Analyst", region: "Sfax", lastActive: "1 hr ago", color: "#8b5cf6" },
]

const ROLE_COLORS: Record<string, { bg: string; color: string }> = {
  Admin: { bg: "oklch(0.5386 0.1937 26.7249 / 0.12)", color: "oklch(0.5386 0.1937 26.7249)" },
  Coordinator: { bg: "oklch(0.6731 0.1624 144.2083 / 0.12)", color: "oklch(0.6731 0.1624 144.2083)" },
  Analyst: { bg: "oklch(0.65 0.15 230 / 0.12)", color: "oklch(0.65 0.15 230)" },
  Viewer: { bg: "oklch(0.5 0 0 / 0.1)", color: "oklch(0.65 0 0)" },
}

const API_KEYS = [
  { id: 1, name: "Production API", key: "ew_live_****3f8a", created: "Jan 15, 2026", lastUsed: "2 min ago", permissions: ["read", "write", "alerts"] },
  { id: 2, name: "Dashboard Analytics", key: "ew_live_****9c21", created: "Mar 02, 2026", lastUsed: "1 hr ago", permissions: ["read"] },
  { id: 3, name: "Zapier Integration", key: "ew_live_****a74d", created: "Apr 10, 2026", lastUsed: "Yesterday", permissions: ["read", "alerts"] },
]

const INTEGRATIONS = [
  { name: "Slack", icon: MessageSquare, connected: true, detail: "EarthMind Alerts workspace", lastSync: "4 min ago", quota: null },
  { name: "Google Earth Engine", icon: Globe, connected: true, detail: "API connected", lastSync: "12 min ago", quota: 78 },
  { name: "WhatsApp Business", icon: MessageSquare, connected: false, detail: "Send alerts via WhatsApp", lastSync: null, quota: null },
  { name: "Zapier", icon: Zap, connected: true, detail: "3 active Zaps", lastSync: "1 hr ago", quota: null },
  { name: "ArcGIS", icon: BarChart3, connected: false, detail: "Advanced GIS mapping", lastSync: null, quota: null },
  { name: "UNEP Data Hub", icon: Database, connected: true, detail: "Environmental datasets", lastSync: "30 min ago", quota: 45 },
]

const DATA_SOURCES = [
  { name: "Sentinel-2A Satellite", type: "Satellite", enabled: true, status: "Live" },
  { name: "Landsat-9 Satellite", type: "Satellite", enabled: true, status: "Live" },
  { name: "MODIS-Terra", type: "Satellite", enabled: true, status: "Live" },
  { name: "ECMWF Weather API", type: "Weather", enabled: true, status: "Live" },
  { name: "OpenAQ Air Quality", type: "Air Quality", enabled: false, status: "Disabled" },
  { name: "Global Flood Monitor", type: "Hydrology", enabled: true, status: "Live" },
  { name: "Fire Information System", type: "Fire", enabled: true, status: "Live" },
]

const ROLE_PERMISSIONS = [
  { capability: "View Dashboard", Admin: true, Coordinator: true, Analyst: true, Viewer: true },
  { capability: "View Alerts", Admin: true, Coordinator: true, Analyst: true, Viewer: true },
  { capability: "Acknowledge Alerts", Admin: true, Coordinator: true, Analyst: true, Viewer: false },
  { capability: "Dispatch Teams", Admin: true, Coordinator: true, Analyst: false, Viewer: false },
  { capability: "Generate AI Reports", Admin: true, Coordinator: true, Analyst: true, Viewer: false },
  { capability: "Manage Team", Admin: true, Coordinator: false, Analyst: false, Viewer: false },
  { capability: "Manage API Keys", Admin: true, Coordinator: false, Analyst: false, Viewer: false },
  { capability: "Configure Settings", Admin: true, Coordinator: false, Analyst: false, Viewer: false },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────
function SectionTitle({ icon: Icon, title, desc }: { icon: React.ElementType; title: string; desc?: string }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
        <Icon className="size-4 text-primary" />
      </div>
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        {desc && <p className="text-xs text-muted-foreground">{desc}</p>}
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function SettingsPage() {
  const { setTheme, theme } = useTheme()
  const [toast, setToast] = useState<string | null>(null)
  const [members, setMembers] = useState(TEAM_MEMBERS)
  const [apiKeys, setApiKeys] = useState(API_KEYS)
  const [dataSources, setDataSources] = useState(DATA_SOURCES)
  const [showKey, setShowKey] = useState<number | null>(null)
  const [newlyGeneratedKey, setNewlyGeneratedKey] = useState<string | null>(null)
  const [notifChannels, setNotifChannels] = useState({
    email: true, sms: false, slack: true, whatsapp: false, push: true,
  })
  const [webhookUrl, setWebhookUrl] = useState("https://hooks.myorg.io/eco-alerts")

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  const generateKey = () => {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
    const key = "ew_live_" + Array.from({ length: 24 }, () => chars[Math.floor(Math.random() * chars.length)]).join("")
    setNewlyGeneratedKey(key)
    setApiKeys(prev => [...prev, {
      id: Date.now(), name: "New API Key", key: `ew_live_****${key.slice(-4)}`,
      created: "Today", lastUsed: "Never", permissions: ["read"],
    }])
  }

  return (
    <div className="p-6">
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
      <div className="flex items-center gap-3 mb-6">
        <div className="size-11 rounded-xl bg-primary/15 flex items-center justify-center">
          <Settings className="size-6 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold">Settings</h1>
          <p className="text-sm text-muted-foreground">Configure your EarthMind platform preferences</p>
        </div>
      </div>

      <Tabs defaultValue="general">
        <TabsList className="mb-6 flex-wrap h-auto gap-1">
          <TabsTrigger value="general" className="text-xs">General</TabsTrigger>
          <TabsTrigger value="notifications" className="text-xs">Notifications</TabsTrigger>
          <TabsTrigger value="integrations" className="text-xs">Integrations</TabsTrigger>
          <TabsTrigger value="team" className="text-xs">Team</TabsTrigger>
          <TabsTrigger value="apikeys" className="text-xs">API Keys</TabsTrigger>
          <TabsTrigger value="datasources" className="text-xs">Data Sources</TabsTrigger>
        </TabsList>

        {/* ─── GENERAL ─────────────────────────────────────────────────── */}
        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardContent className="pt-6 space-y-5">
              <SectionTitle icon={Globe} title="Organization Profile" desc="Your organization's public information" />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs mb-1.5 block">Organization Name</Label>
                  <Input defaultValue="EarthMind Tunisia" className="text-sm" />
                </div>
                <div>
                  <Label className="text-xs mb-1.5 block">Website</Label>
                  <Input defaultValue="https://earthmind.tn" className="text-sm" />
                </div>
              </div>
              <div>
                <Label className="text-xs mb-1.5 block">Description</Label>
                <Textarea
                  defaultValue="EarthMind Tunisia monitors and protects Tunisia's natural ecosystems — from Kroumirie forests to the Gabès coastline — using satellite intelligence and field teams."
                  className="text-sm min-h-20 resize-none"
                />
              </div>
              <div>
                <Label className="text-xs mb-2 block">Organization Logo</Label>
                <div
                  className="rounded-xl border-2 border-dashed p-4 flex items-center gap-4 cursor-pointer hover:border-primary/40 transition-colors"
                  onClick={() => showToast("Logo upload coming soon")}
                >
                  <div className="size-14 rounded-xl bg-primary/10 flex items-center justify-center">
                    <span className="text-lg font-bold text-primary">EW</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Click to upload logo</p>
                    <p className="text-xs text-muted-foreground">PNG, SVG — max 2MB</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 space-y-5">
              <SectionTitle icon={Settings} title="Platform Preferences" />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs mb-1.5 block">Default Region</Label>
                  <Select defaultValue="jendouba">
                    <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="jendouba">Jendouba Forest Zone</SelectItem>
                      <SelectItem value="gabes">Gabès Gulf</SelectItem>
                      <SelectItem value="tunis">Greater Tunis</SelectItem>
                      <SelectItem value="sfax">Sfax Industrial Zone</SelectItem>
                      <SelectItem value="bizerte">Bizerte Bay</SelectItem>
                      <SelectItem value="kasserine">Kasserine Highlands</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs mb-1.5 block">Language</Label>
                  <Select defaultValue="en">
                    <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="fr">Français</SelectItem>
                      <SelectItem value="ar">العربية</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs mb-1.5 block">Timezone</Label>
                  <Select defaultValue="utc+1">
                    <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="utc">UTC</SelectItem>
                      <SelectItem value="utc+1">UTC+1 (Tunis)</SelectItem>
                      <SelectItem value="utc+2">UTC+2 (Tunis — Summer)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs mb-1.5 block">Map Default View</Label>
                  <Select defaultValue="satellite">
                    <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="satellite">Satellite</SelectItem>
                      <SelectItem value="terrain">Terrain</SelectItem>
                      <SelectItem value="hybrid">Hybrid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-between py-3 border-t border-border/50">
                <div>
                  <p className="text-sm font-medium">Units</p>
                  <p className="text-xs text-muted-foreground">Measurement system for distances and areas</p>
                </div>
                <div className="flex rounded-lg overflow-hidden ring-1 ring-border">
                  {["Metric", "Imperial"].map(u => (
                    <button
                      key={u}
                      className="px-4 py-1.5 text-xs font-medium transition-colors"
                      style={{
                        background: u === "Metric" ? "oklch(0.6731 0.1624 144.2083)" : "transparent",
                        color: u === "Metric" ? "var(--primary-foreground)" : "var(--muted-foreground)",
                      }}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between py-3 border-t border-border/50">
                <div>
                  <p className="text-sm font-medium">Theme</p>
                  <p className="text-xs text-muted-foreground">Platform color scheme</p>
                </div>
                <div className="flex rounded-lg overflow-hidden ring-1 ring-border">
                  {["Light", "Dark", "System"].map(t => (
                    <button
                      key={t}
                      onClick={() => setTheme(t.toLowerCase() as "light" | "dark" | "system")}
                      className="px-4 py-1.5 text-xs font-medium transition-colors"
                      style={{
                        background: theme === t.toLowerCase() ? "oklch(0.6731 0.1624 144.2083)" : "transparent",
                        color: theme === t.toLowerCase() ? "var(--primary-foreground)" : "var(--muted-foreground)",
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <Button className="bg-primary text-primary-foreground text-sm gap-2" onClick={() => showToast("Settings saved successfully!")}>
                  <Check className="size-4" />
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── NOTIFICATIONS ───────────────────────────────────────────── */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardContent className="pt-6 space-y-5">
              <SectionTitle icon={Bell} title="Alert Thresholds" desc="Configure when you receive notifications" />
              {[
                { label: "Critical Alerts", desc: "Always notify — immediate threat", value: 100, color: "#ef4444" },
                { label: "Warning Alerts", desc: "Notify if > 3 per hour", value: 65, color: "oklch(0.75 0.15 80)" },
                { label: "Info Alerts", desc: "Daily digest only", value: 30, color: "oklch(0.65 0.15 230)" },
              ].map(threshold => (
                <div key={threshold.label} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{threshold.label}</p>
                      <p className="text-xs text-muted-foreground">{threshold.desc}</p>
                    </div>
                    <span className="text-xs font-mono font-semibold" style={{ color: threshold.color }}>
                      {threshold.value}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0} max={100} defaultValue={threshold.value}
                    className="w-full h-1.5 rounded-full cursor-pointer"
                    style={{ accentColor: threshold.color }}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 space-y-4">
              <SectionTitle icon={Bell} title="Notification Channels" />
              {[
                { key: "email", label: "Email", icon: Mail, detail: "k.benhassen@earthmind.tn" },
                { key: "sms", label: "SMS", icon: Phone, detail: "+216 71 234 567" },
                { key: "slack", label: "Slack", icon: MessageSquare, detail: "#eco-alerts channel" },
                { key: "whatsapp", label: "WhatsApp", icon: MessageSquare, detail: "Not configured" },
                { key: "push", label: "Push Notifications", icon: Zap, detail: "Browser & mobile" },
              ].map(channel => (
                <div key={channel.key} className="flex items-center justify-between py-3 border-b border-border/30 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded-lg bg-muted/70 flex items-center justify-center">
                      <channel.icon className="size-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{channel.label}</p>
                      <p className="text-xs text-muted-foreground">{channel.detail}</p>
                    </div>
                  </div>
                  <Switch
                    checked={notifChannels[channel.key as keyof typeof notifChannels]}
                    onCheckedChange={(v) => setNotifChannels(prev => ({ ...prev, [channel.key]: v }))}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 space-y-4">
              <SectionTitle icon={Bell} title="Digest & Quiet Hours" />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs mb-1.5 block">Digest Frequency</Label>
                  <Select defaultValue="realtime">
                    <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="realtime">Real-time</SelectItem>
                      <SelectItem value="hourly">Hourly Summary</SelectItem>
                      <SelectItem value="daily">Daily Summary</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs mb-1.5 block">Quiet Hours</Label>
                  <div className="flex items-center gap-2">
                    <Input type="time" defaultValue="22:00" className="text-xs" />
                    <span className="text-xs text-muted-foreground">to</span>
                    <Input type="time" defaultValue="07:00" className="text-xs" />
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm" className="text-xs gap-2" onClick={() => showToast("Test notification sent!")}>
                <Bell className="size-3" />
                Test Notification
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── INTEGRATIONS ────────────────────────────────────────────── */}
        <TabsContent value="integrations" className="space-y-4">
          {INTEGRATIONS.map(integration => (
            <Card key={integration.name}>
              <CardContent className="pt-5 pb-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="size-10 rounded-xl bg-muted/50 flex items-center justify-center">
                      <integration.icon className="size-5 text-muted-foreground" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-semibold">{integration.name}</p>
                        {integration.connected ? (
                          <Badge style={{ background: "oklch(0.6731 0.1624 144.2083 / 0.12)", color: "oklch(0.6731 0.1624 144.2083)", border: "none" }} className="text-[10px]">
                            Connected
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px] text-muted-foreground">Not Connected</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{integration.detail}</p>
                      {integration.connected && integration.lastSync && (
                        <p className="text-[10px] text-muted-foreground font-mono mt-1">Last sync: {integration.lastSync}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {integration.quota !== null && (
                      <div className="w-32">
                        <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                          <span>API Quota</span>
                          <span>{integration.quota}%</span>
                        </div>
                        <Progress value={integration.quota} className="h-1.5" />
                      </div>
                    )}
                    <Button
                      size="sm"
                      variant={integration.connected ? "outline" : "default"}
                      className={`text-xs ${!integration.connected ? "bg-primary text-primary-foreground" : ""}`}
                      onClick={() => showToast(integration.connected ? `${integration.name} disconnected` : `Connecting to ${integration.name}...`)}
                    >
                      {integration.connected ? "Disconnect" : "Connect"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          <Card>
            <CardContent className="pt-5 space-y-3">
              <div className="flex items-center gap-3 mb-2">
                <div className="size-10 rounded-xl bg-muted/50 flex items-center justify-center">
                  <Globe className="size-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Custom Webhook</p>
                  <p className="text-xs text-muted-foreground">Send alerts to any HTTP endpoint</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Input
                  value={webhookUrl}
                  onChange={e => setWebhookUrl(e.target.value)}
                  className="text-sm font-mono flex-1"
                  placeholder="https://your-endpoint.com/hook"
                />
                <Button size="sm" variant="outline" className="text-xs shrink-0" onClick={() => showToast("Webhook test sent successfully!")}>
                  Test
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── TEAM ────────────────────────────────────────────────────── */}
        <TabsContent value="team" className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{members.length} members</p>
            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm" className="text-xs gap-2 bg-primary text-primary-foreground">
                  <Plus className="size-3" />
                  Invite Member
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Invite Team Member</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs mb-1 block">Email Address</Label>
                    <Input type="email" placeholder="colleague@organization.org" className="text-sm" />
                  </div>
                  <div>
                    <Label className="text-xs mb-1 block">Role</Label>
                    <Select>
                      <SelectTrigger className="text-sm"><SelectValue placeholder="Select role..." /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="coordinator">Coordinator</SelectItem>
                        <SelectItem value="analyst">Analyst</SelectItem>
                        <SelectItem value="viewer">Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs mb-1 block">Region</Label>
                    <Select>
                      <SelectTrigger className="text-sm"><SelectValue placeholder="Assign region..." /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="jendouba">Jendouba Forest Zone</SelectItem>
                        <SelectItem value="gabes">Gabès Gulf</SelectItem>
                        <SelectItem value="bizerte">Bizerte Bay</SelectItem>
                        <SelectItem value="kasserine">Kasserine Highlands</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="w-full bg-primary text-primary-foreground text-sm" onClick={() => showToast("Invitation sent!")}>
                    Send Invitation
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Member</TableHead>
                  <TableHead className="text-xs">Role</TableHead>
                  <TableHead className="text-xs">Region</TableHead>
                  <TableHead className="text-xs">Last Active</TableHead>
                  <TableHead className="text-xs">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((member, i) => (
                  <TableRow key={i}>
                    <TableCell className="py-3">
                      <div className="flex items-center gap-3">
                        <Avatar size="sm">
                          <AvatarFallback style={{ background: member.color + "33", color: member.color }} className="text-xs">
                            {member.initials}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-xs font-medium">{member.name}</p>
                          <p className="text-[10px] text-muted-foreground">{member.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: ROLE_COLORS[member.role]?.bg, color: ROLE_COLORS[member.role]?.color }}>
                        {member.role}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground py-3">{member.region}</TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground py-3">{member.lastActive}</TableCell>
                    <TableCell className="py-3">
                      <div className="flex gap-1.5">
                        <Button size="sm" variant="ghost" className="h-7 text-xs px-2" onClick={() => showToast("Role editor opened")}>
                          <Edit className="size-3" />
                        </Button>
                        <Button
                          size="sm" variant="ghost" className="h-7 text-xs px-2 text-destructive hover:text-destructive"
                          onClick={() => { setMembers(prev => prev.filter((_, idx) => idx !== i)); showToast("Member removed") }}
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Shield className="size-4 text-primary" />
                Role Permissions
              </CardTitle>
              <CardDescription>What each role can do on the platform</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Capability</TableHead>
                    {["Admin", "Coordinator", "Analyst", "Viewer"].map(r => (
                      <TableHead key={r} className="text-xs text-center" style={{ color: ROLE_COLORS[r]?.color }}>{r}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ROLE_PERMISSIONS.map((row, i) => (
                    <TableRow key={i}>
                      <TableCell className="text-xs py-2">{row.capability}</TableCell>
                      {["Admin", "Coordinator", "Analyst", "Viewer"].map(role => (
                        <TableCell key={role} className="text-center py-2">
                          {row[role as keyof typeof row] ? (
                            <Check className="size-3.5 text-primary mx-auto" />
                          ) : (
                            <span className="block w-3.5 h-0.5 bg-border mx-auto rounded-full" />
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── API KEYS ────────────────────────────────────────────────── */}
        <TabsContent value="apikeys" className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{apiKeys.length} keys</p>
            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm" className="text-xs gap-2 bg-primary text-primary-foreground">
                  <Plus className="size-3" />
                  Generate New Key
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Generate API Key</DialogTitle>
                </DialogHeader>
                {newlyGeneratedKey ? (
                  <div className="space-y-4">
                    <div className="rounded-xl p-4 bg-amber-500/10 border border-amber-500/30">
                      <p className="text-xs text-amber-400 font-semibold mb-2">⚠ This key will only be shown once</p>
                      <div className="flex items-center gap-2 bg-black/20 rounded-lg p-3">
                        <code className="text-xs font-mono text-foreground flex-1 break-all">{newlyGeneratedKey}</code>
                        <Button size="sm" variant="ghost" className="shrink-0 h-7" onClick={() => { navigator.clipboard.writeText(newlyGeneratedKey); showToast("Key copied!") }}>
                          <Copy className="size-3" />
                        </Button>
                      </div>
                    </div>
                    <Button className="w-full text-sm" variant="outline" onClick={() => setNewlyGeneratedKey(null)}>Done</Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs mb-1 block">Key Name</Label>
                      <Input placeholder="e.g. Production API" className="text-sm" />
                    </div>
                    <div>
                      <Label className="text-xs mb-2 block">Permissions</Label>
                      <div className="space-y-2">
                        {["Read data", "Write alerts", "Manage teams", "API admin"].map(p => (
                          <div key={p} className="flex items-center gap-2">
                            <Checkbox id={p} />
                            <Label htmlFor={p} className="text-xs cursor-pointer">{p}</Label>
                          </div>
                        ))}
                      </div>
                    </div>
                    <Button className="w-full bg-primary text-primary-foreground text-sm" onClick={generateKey}>Generate Key</Button>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>

          {apiKeys.map((key) => (
            <Card key={key.id}>
              <CardContent className="pt-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center mt-0.5">
                      <Key className="size-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold mb-1">{key.name}</p>
                      <div className="flex items-center gap-2 mb-2">
                        <code className="text-xs font-mono bg-muted/70 px-2 py-0.5 rounded">
                          {showKey === key.id ? key.key.replace(/\*+/, "x2k9m4p7q1n8") : key.key}
                        </code>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setShowKey(prev => prev === key.id ? null : key.id)}>
                          {showKey === key.id ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
                        </Button>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => showToast("Key copied!")}>
                          <Copy className="size-3" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-4 text-[10px] text-muted-foreground font-mono">
                        <span>Created: {key.created}</span>
                        <span>Last used: {key.lastUsed}</span>
                      </div>
                      <div className="flex gap-1 mt-2">
                        {key.permissions.map(p => (
                          <span key={p} className="text-[10px] px-1.5 py-0.5 rounded-full capitalize" style={{ background: "oklch(0.6731 0.1624 144.2083 / 0.1)", color: "oklch(0.6731 0.1624 144.2083)" }}>
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm" variant="outline" className="text-xs text-destructive border-destructive/30 hover:bg-destructive/10 shrink-0"
                    onClick={() => { setApiKeys(prev => prev.filter(k => k.id !== key.id)); showToast("API key revoked") }}
                  >
                    Revoke
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* ─── DATA SOURCES ────────────────────────────────────────────── */}
        <TabsContent value="datasources" className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <SectionTitle icon={Database} title="Configured Data Sources" desc="Manage your environmental data ingestion pipeline" />
              <div className="space-y-3">
                {dataSources.map((source, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-border/30 last:border-0">
                    <div className="flex items-center gap-4">
                      <Switch
                        checked={source.enabled}
                        onCheckedChange={(v) => {
                          setDataSources(prev => prev.map((s, idx) => idx === i ? { ...s, enabled: v, status: v ? "Live" : "Disabled" } : s))
                          showToast(v ? `${source.name} enabled` : `${source.name} disabled`)
                        }}
                      />
                      <div>
                        <p className="text-sm font-medium">{source.name}</p>
                        <p className="text-xs text-muted-foreground">{source.type}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                        style={{
                          background: source.status === "Live" ? "oklch(0.6731 0.1624 144.2083 / 0.12)" : "oklch(0.5 0 0 / 0.1)",
                          color: source.status === "Live" ? "oklch(0.6731 0.1624 144.2083)" : "oklch(0.6 0 0)",
                        }}
                      >
                        {source.status}
                      </span>
                      <Button size="sm" variant="ghost" className="h-7 text-xs px-2" onClick={() => showToast(`${source.name} configuration opened`)}>
                        <Settings className="size-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Button variant="outline" className="w-full text-sm gap-2" onClick={() => showToast("Data pipeline refreshed")}>
            <RefreshCw className="size-4" />
            Refresh Pipeline Status
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  )
}
