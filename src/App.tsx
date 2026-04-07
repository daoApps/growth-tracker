import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from '@/context/AppContext'
import { Sidebar } from '@/components/Sidebar'
import { Toaster } from '@/components/ui/toaster'
import { DashboardPage } from '@/pages/DashboardPage'
import { SkillsPage } from '@/pages/SkillsPage'
import { GoalsPage } from '@/pages/GoalsPage'
import { AchievementsPage } from '@/pages/AchievementsPage'
import { AnalyticsPage } from '@/pages/AnalyticsPage'
import { ReportPage } from '@/pages/ReportPage'
import { SettingsPage } from '@/pages/SettingsPage'

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-background">
          <Sidebar />
          <main className="ml-64 p-8">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/skills" element={<SkillsPage />} />
              <Route path="/goals" element={<GoalsPage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/report" element={<ReportPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </main>
          <Toaster />
        </div>
      </BrowserRouter>
    </AppProvider>
  )
}

export default App