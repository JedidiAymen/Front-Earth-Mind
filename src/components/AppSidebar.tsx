import { NavLink, useNavigate } from "react-router-dom"
import {
  Leaf, Home, Map, Brain, Satellite, Bell, FileText, Users, Settings,
  Moon, Sun,
} from "lucide-react"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useTheme } from "@/components/theme-provider"

const navGroups = [
  {
    label: "Overview",
    items: [
      { icon: Home, label: "Dashboard", to: "/dashboard" },
      { icon: Map, label: "Crisis Map", to: "/map" },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { icon: Brain, label: "AI Insights", to: "/ai-insights" },
      { icon: Satellite, label: "Satellite Data", to: "/satellites" },
      { icon: Bell, label: "Alerts", to: "/alerts", badge: "7" },
    ],
  },
  {
    label: "Operations",
    items: [
      { icon: Users, label: "Coordination", to: "/coordination" },
      { icon: FileText, label: "Field Reports", to: "/report" },
    ],
  },
  {
    label: "System",
    items: [
      { icon: Settings, label: "Settings", to: "/settings" },
    ],
  },
]

export function AppSidebar() {
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
            <Leaf className="size-4 text-primary-foreground" />
          </div>
          <span className="text-base font-bold tracking-tight">EarthMind</span>
          <Badge variant="outline" className="ml-auto text-[10px] text-primary border-primary/40">
            v2.4.1
          </Badge>
        </button>
      </SidebarHeader>

      <SidebarContent className="px-2">
        {navGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-[10px] uppercase tracking-widest text-muted-foreground/60 px-2 mb-1">
              {group.label}
            </SidebarGroupLabel>
            <SidebarMenu>
              {group.items.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.to}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all duration-200 ${
                          isActive
                            ? "bg-primary/20 text-primary font-medium"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }`
                      }
                    >
                      <item.icon className="size-4 shrink-0" />
                      <span>{item.label}</span>
                      {item.badge && (
                        <Badge variant="destructive" className="ml-auto text-[10px] h-4 min-w-4 px-1">
                          {item.badge}
                        </Badge>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border/50">
        <div className="flex items-center gap-3 mb-3">
          <Avatar size="sm">
            <AvatarFallback className="bg-primary/20 text-primary text-xs">KB</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate">Karim Benhassen</p>
            <p className="text-[10px] text-muted-foreground truncate">Field Coordinator — North Tunisia</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 shrink-0"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
          </Button>
        </div>
        <div className="flex justify-center">
          <Badge className="text-[10px] bg-amber-500/20 text-amber-400 border-amber-500/30 border">
            DEMO MODE
          </Badge>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
