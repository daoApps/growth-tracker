import { NavLink } from 'react-router-dom'
import { cn } from '@tao/shared'
import {
  LayoutDashboard,
  Sparkles,
  Target,
  Trophy,
  BarChart3,
  FileText,
  Settings,
  TrendingUp,
} from 'lucide-react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: '仪表板' },
  { to: '/skills', icon: Sparkles, label: '技能追踪' },
  { to: '/goals', icon: Target, label: '目标管理' },
  { to: '/achievements', icon: Trophy, label: '成就记录' },
  { to: '/analytics', icon: BarChart3, label: '数据分析' },
  { to: '/report', icon: FileText, label: '年度报告' },
  { to: '/settings', icon: Settings, label: '设置' },
]

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-card flex flex-col">
      {/* Brand */}
      <div className="flex items-center gap-3 px-6 py-5 border-b">
        <div className="h-9 w-9 rounded-lg gradient-emerald flex items-center justify-center shadow-emerald">
          <TrendingUp className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-base font-bold text-foreground tracking-tight">GrowthPath</h1>
          <p className="text-xs text-muted-foreground">个人成长追踪</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-smooth',
                isActive
                  ? 'bg-emerald-muted text-emerald'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              )
            }
          >
            <item.icon className="h-4.5 w-4.5 shrink-0" style={{ width: 18, height: 18 }} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer hero image hint */}
      <div className="p-4 m-3 rounded-lg overflow-hidden relative">
        <img
          src="/images/hero-growth.png"
          alt="成长之路"
          className="w-full h-24 object-cover rounded-lg opacity-60"
          loading="lazy"
        />
        <div className="absolute inset-4 flex items-end">
          <p className="text-xs font-medium text-foreground/80">持续成长，每天进步一点点</p>
        </div>
      </div>
    </aside>
  )
}