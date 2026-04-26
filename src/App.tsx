import { ThemeProvider } from "@/components/theme-provider"
import { BrowserRouter, Routes, Route } from "react-router-dom"
import Layout from "@/components/Layout"
import LandingPage from "@/pages/LandingPage"
import DashboardPage from "@/pages/DashboardPage"
import CrisisMapPage from "@/pages/CrisisMapPage"
import AIInsightsPage from "@/pages/AIInsightsPage"
import AlertsPage from "@/pages/AlertsPage"
import CoordinationPage from "@/pages/CoordinationPage"
import CitizenReportPage from "@/pages/CitizenReportPage"
import SatellitePage from "@/pages/SatellitePage"
import SettingsPage from "@/pages/SettingsPage"
import ComponentsPage from "@/components/cards"

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/map" element={<CrisisMapPage />} />
            <Route path="/ai-insights" element={<AIInsightsPage />} />
            <Route path="/alerts" element={<AlertsPage />} />
            <Route path="/coordination" element={<CoordinationPage />} />
            <Route path="/report" element={<CitizenReportPage />} />
            <Route path="/satellites" element={<SatellitePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/components" element={<ComponentsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
