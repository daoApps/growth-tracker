import { useApp } from '@/context/AppContext'
import { Card, CardContent, CardHeader, CardTitle, Button } from '@tao/ui'
import {
  FileText, Trophy, Target, Sparkles, TrendingUp, Calendar, Download,
} from 'lucide-react'
import { format } from 'date-fns'

const categoryLabels: Record<string, string> = {
  learning: '📚 学习成就',
  project: '🚀 项目成就',
  personal: '💪 个人突破',
  career: '💼 职业发展',
}

export function ReportPage() {
  const { data } = useApp()
  const { skills, goals, achievements, settings } = data

  const currentYear = new Date().getFullYear()
  const yearStr = String(currentYear)

  // Filter data for current year
  const yearGoals = goals.filter((g) => g.createdAt.startsWith(yearStr))
  const yearCompletedGoals = yearGoals.filter((g) => g.status === 'completed')
  const yearAchievements = achievements.filter((a) => a.date.startsWith(yearStr))

  // Skill growth comparison
  const skillGrowth = skills.map((s) => {
    const yearHistory = s.history.filter((h) => h.date.startsWith(yearStr))
    const startLevel = yearHistory.length > 0 ? yearHistory[0].level : s.level
    const endLevel = s.level
    return {
      name: s.name,
      category: s.category,
      startLevel,
      endLevel,
      growth: endLevel - startLevel,
    }
  }).sort((a, b) => b.growth - a.growth)

  // Group achievements by category
  const achievementsByCategory: Record<string, typeof achievements> = {}
  yearAchievements.forEach((a) => {
    if (!achievementsByCategory[a.category]) achievementsByCategory[a.category] = []
    achievementsByCategory[a.category].push(a)
  })

  function handleExportReport() {
    const report = generateReportText()
    const blob = new Blob([report], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `growth-report-${currentYear}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  function generateReportText(): string {
    let text = `# ${currentYear} 年度成长报告\n\n`
    text += `**${settings.displayName}**\n\n`
    text += `生成日期: ${format(new Date(), 'yyyy年M月d日')}\n\n`
    text += `---\n\n`

    text += `## 📊 年度概览\n\n`
    text += `- 总技能数: ${skills.length}\n`
    text += `- 年度目标: ${yearGoals.length} (已完成 ${yearCompletedGoals.length})\n`
    text += `- 年度成就: ${yearAchievements.length}\n\n`

    text += `## 🎯 目标完成情况\n\n`
    yearCompletedGoals.forEach((g) => {
      text += `- ✅ ${g.title}\n`
    })
    yearGoals.filter((g) => g.status === 'in-progress').forEach((g) => {
      text += `- ⏳ ${g.title} (${g.progress}%)\n`
    })
    text += '\n'

    text += `## 🏆 成就回顾\n\n`
    Object.entries(achievementsByCategory).forEach(([cat, achs]) => {
      text += `### ${categoryLabels[cat] || cat}\n\n`
      achs.forEach((a) => {
        text += `- ${a.title} (${a.date})\n`
      })
      text += '\n'
    })

    text += `## 📈 技能成长\n\n`
    skillGrowth.forEach((s) => {
      text += `- ${s.name}: ${s.startLevel}% → ${s.endLevel}% (+${s.growth})\n`
    })

    return text
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">年度报告</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {currentYear} 年度成长回顾
          </p>
        </div>
        <Button variant="default" onClick={handleExportReport}>
          <Download className="h-4 w-4 mr-2" />
          导出报告
        </Button>
      </div>

      {/* Report Header Card */}
      <Card className="border-border/50 overflow-hidden">
        <div className="gradient-primary p-8 text-center">
          <FileText className="h-12 w-12 mx-auto text-primary-foreground opacity-80 mb-3" />
          <h2 className="text-2xl font-bold text-primary-foreground">
            {currentYear} 年度成长报告
          </h2>
          <p className="text-sm text-primary-foreground/80 mt-2">
            {settings.displayName} · 生成于 {format(new Date(), 'yyyy年M月d日')}
          </p>
        </div>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { label: '技能总数', value: skills.length, icon: Sparkles, color: 'text-emerald' },
          { label: '年度目标', value: yearGoals.length, icon: Target, color: 'text-amber' },
          { label: '已完成目标', value: yearCompletedGoals.length, icon: Target, color: 'text-emerald' },
          { label: '年度成就', value: yearAchievements.length, icon: Trophy, color: 'text-purple' },
        ].map((metric, i) => (
          <Card
            key={metric.label}
            className="border-border/50 opacity-0 animate-fade-in"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <CardContent className="p-5 text-center">
              <metric.icon className={`h-6 w-6 mx-auto mb-2 ${metric.color}`} />
              <p className="text-3xl font-bold text-foreground">{metric.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{metric.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Completed Goals */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Target className="h-4 w-4 text-emerald" />
            已完成目标
          </CardTitle>
        </CardHeader>
        <CardContent>
          {yearCompletedGoals.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              本年度暂无已完成的目标
            </p>
          ) : (
            <div className="space-y-3">
              {yearCompletedGoals.map((goal) => (
                <div key={goal.id} className="flex items-center gap-3 p-3 rounded-lg bg-emerald-muted/30 border border-emerald/10">
                  <div className="h-8 w-8 rounded-full bg-emerald/20 flex items-center justify-center">
                    <span className="text-emerald text-sm">✓</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{goal.title}</p>
                    <p className="text-xs text-muted-foreground">{goal.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top Achievements */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Trophy className="h-4 w-4 text-purple" />
            年度成就
          </CardTitle>
        </CardHeader>
        <CardContent>
          {yearAchievements.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              本年度暂无成就记录
            </p>
          ) : (
            <div className="space-y-4">
              {Object.entries(achievementsByCategory).map(([cat, achs]) => (
                <div key={cat}>
                  <h4 className="text-sm font-medium text-foreground mb-2">
                    {categoryLabels[cat] || cat}
                  </h4>
                  <div className="space-y-2 ml-2">
                    {achs.map((ach) => (
                      <div key={ach.id} className="flex items-center gap-2">
                        <div className="h-1.5 w-1.5 rounded-full bg-purple" />
                        <span className="text-sm text-foreground">{ach.title}</span>
                        <span className="text-xs text-muted-foreground ml-auto">
                          {format(new Date(ach.date), 'M月d日')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Skill Growth */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <TrendingUp className="h-4 w-4 text-emerald" />
            技能成长对比
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {skillGrowth.map((s) => (
              <div key={s.name} className="flex items-center gap-4">
                <div className="w-28 shrink-0">
                  <p className="text-sm font-medium text-foreground">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.category}</p>
                </div>
                <div className="flex-1 flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-8 text-right">{s.startLevel}%</span>
                  <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden relative">
                    <div
                      className="absolute left-0 top-0 h-full rounded-full bg-muted-foreground/30"
                      style={{ width: `${s.startLevel}%` }}
                    />
                    <div
                      className="absolute left-0 top-0 h-full rounded-full gradient-emerald"
                      style={{ width: `${s.endLevel}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-emerald w-8">{s.endLevel}%</span>
                </div>
                <span className={`text-xs font-bold w-10 text-right ${s.growth > 0 ? 'text-emerald' : 'text-muted-foreground'}`}>
                  {s.growth > 0 ? `+${s.growth}` : s.growth}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}