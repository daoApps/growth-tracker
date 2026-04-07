import { useApp } from '@/context/AppContext'
import { Card, CardContent, CardHeader, CardTitle } from '@tao/ui'
import { ProgressBar } from '@/components/ui/progress-bar'
import {
  Sparkles,
  Target,
  Trophy,
  Flame,
  ArrowUpRight,
  Calendar,
  Clock,
} from 'lucide-react'
import { format, differenceInDays } from 'date-fns'

const categoryIcons: Record<string, string> = {
  learning: '📚',
  project: '🚀',
  personal: '💪',
  career: '💼',
}

export function DashboardPage() {
  const { data } = useApp()
  const { skills, goals, achievements } = data

  const activeGoals = goals.filter((g) => g.status === 'in-progress')
  const completedGoals = goals.filter((g) => g.status === 'completed')
  const avgSkillLevel = skills.length
    ? Math.round(skills.reduce((s, sk) => s + sk.level, 0) / skills.length)
    : 0

  // Streak: consecutive days with any activity (simplified)
  const streakDays = 14 // demo value

  const stats = [
    {
      label: '技能总数',
      value: skills.length,
      icon: Sparkles,
      colorClass: 'gradient-emerald shadow-emerald',
      mutedBg: 'bg-emerald-muted',
    },
    {
      label: '进行中目标',
      value: activeGoals.length,
      icon: Target,
      colorClass: 'gradient-amber shadow-amber',
      mutedBg: 'bg-amber-muted',
    },
    {
      label: '成就总数',
      value: achievements.length,
      icon: Trophy,
      colorClass: 'gradient-purple shadow-purple',
      mutedBg: 'bg-purple-muted',
    },
    {
      label: '连续打卡',
      value: `${streakDays}天`,
      icon: Flame,
      colorClass: 'bg-destructive shadow-sm',
      mutedBg: 'bg-destructive/10',
    },
  ]

  // Upcoming deadlines
  const upcomingGoals = [...activeGoals]
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 3)

  // Recent achievements
  const recentAchievements = [...achievements]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4)

  // Top skills
  const topSkills = [...skills].sort((a, b) => b.level - a.level).slice(0, 5)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">仪表板</h1>
        <p className="text-sm text-muted-foreground mt-1">
          欢迎回来，{data.settings.displayName}。今天继续成长吧！
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <Card
            key={stat.label}
            className="hover:shadow-elevated opacity-0 animate-fade-in border-border/50"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
                </div>
                <div className={`h-10 w-10 rounded-lg ${stat.colorClass} flex items-center justify-center`}>
                  <stat.icon className="h-5 w-5 text-primary-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Skills */}
        <Card className="lg:col-span-2 border-border/50">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald" />
                技能概览
              </CardTitle>
              <span className="text-xs text-muted-foreground">
                平均水平 {avgSkillLevel}%
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {topSkills.map((skill, i) => (
              <div
                key={skill.id}
                className="opacity-0 animate-fade-in"
                style={{ animationDelay: `${0.3 + i * 0.08}s` }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">{skill.name}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                      {skill.category}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-emerald">{skill.level}%</span>
                </div>
                <ProgressBar
                  value={skill.level}
                  showLabel={false}
                  size="sm"
                  colorClass={
                    skill.level >= 70
                      ? 'gradient-emerald'
                      : skill.level >= 40
                        ? 'gradient-amber'
                        : 'gradient-purple'
                  }
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Upcoming Deadlines */}
        <Card className="border-border/50">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-amber" />
              即将到期
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingGoals.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">暂无即将到期的目标</p>
            ) : (
              upcomingGoals.map((goal, i) => {
                const daysLeft = differenceInDays(new Date(goal.deadline), new Date())
                return (
                  <div
                    key={goal.id}
                    className="p-3 rounded-lg bg-secondary/50 border border-border/50 opacity-0 animate-fade-in"
                    style={{ animationDelay: `${0.4 + i * 0.1}s` }}
                  >
                    <div className="flex items-start justify-between">
                      <h4 className="text-sm font-medium text-foreground leading-tight">
                        {goal.title}
                      </h4>
                      <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {daysLeft > 0 ? `剩余 ${daysLeft} 天` : '已过期'}
                      </span>
                      <span className="text-xs font-medium text-amber ml-auto">
                        {goal.progress}%
                      </span>
                    </div>
                    <ProgressBar
                      value={goal.progress}
                      showLabel={false}
                      size="sm"
                      colorClass="gradient-amber"
                      className="mt-2"
                    />
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Achievements */}
      <Card className="border-border/50">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-purple" />
            近期成就
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentAchievements.map((ach, i) => (
              <div
                key={ach.id}
                className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30 border border-border/30 opacity-0 animate-fade-in"
                style={{ animationDelay: `${0.5 + i * 0.08}s` }}
              >
                <span className="text-xl mt-0.5">{categoryIcons[ach.category] || '🏆'}</span>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-foreground">{ach.title}</h4>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                    {ach.description}
                  </p>
                  <p className="text-xs text-muted-foreground/70 mt-1">
                    {format(new Date(ach.date), 'yyyy年M月d日')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border/50 bg-emerald-muted/30">
          <CardContent className="p-5 text-center">
            <p className="text-3xl font-bold text-emerald">{completedGoals.length}</p>
            <p className="text-xs text-muted-foreground mt-1">已完成目标</p>
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-amber-muted/30">
          <CardContent className="p-5 text-center">
            <p className="text-3xl font-bold text-amber">{avgSkillLevel}%</p>
            <p className="text-xs text-muted-foreground mt-1">平均技能水平</p>
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-purple-muted/30">
          <CardContent className="p-5 text-center">
            <p className="text-3xl font-bold text-purple">{achievements.length}</p>
            <p className="text-xs text-muted-foreground mt-1">累计成就</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}