import { Outlet, useLocation, useNavigate } from "react-router-dom"
import { Bell, Search, ChevronDown } from "lucide-react"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/AppSidebar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"

const routeTitles: Record<string, string> = {
  "/dashboard": "Tableau de bord",
  "/map": "Carte de crise",
  "/ai-insights": "Analyses IA",
  "/alerts": "Alertes",
  "/coordination": "Centre de coordination",
  "/report": "Rapports de terrain",
  "/satellites": "Renseignement satellite",
  "/settings": "Paramètres",
}

export default function Layout() {
  const location = useLocation()
  const navigate = useNavigate()
  const title = routeTitles[location.pathname] ?? "EarthMind"

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        {/* Top header */}
        <header className="flex h-14 items-center gap-3 border-b border-border/50 bg-card/50 backdrop-blur-sm px-4 sticky top-0 z-40">
          <SidebarTrigger className="shrink-0" />
          <Separator orientation="vertical" className="h-5" />
          <span className="font-semibold text-sm">{title}</span>

          <div className="relative flex-1 max-w-xs ml-4">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input
              placeholder="Rechercher incidents, régions..."
              className="pl-8 h-8 text-xs bg-muted/50 border-0 focus-visible:ring-1"
            />
          </div>

          <div className="ml-auto flex items-center gap-3">
            {/* LIVE indicator */}
            <div className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full bg-primary animate-blink-live"
                style={{ boxShadow: "0 0 6px oklch(0.6731 0.1624 144.2083)" }}
              />
              <span className="text-xs text-primary font-mono font-semibold">EN DIRECT</span>
            </div>

            {/* Notification bell */}
            <Button variant="ghost" size="icon" className="size-8 relative">
              <Bell className="size-4" />
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[9px] flex items-center justify-center"
              >
                7
              </Badge>
            </Button>

            {/* Avatar dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 h-8 px-2">
                  <Avatar size="sm">
                    <AvatarFallback className="bg-primary/20 text-primary text-xs">SC</AvatarFallback>
                  </Avatar>
                  <ChevronDown className="size-3 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onClick={() => navigate("/settings")}>
                  Profil
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/settings")}>
                  Paramètres
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive">
                  Déconnexion
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
