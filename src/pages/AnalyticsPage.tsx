import { useApp } from '@/context/AppContext'
import { Card, CardContent, CardHeader, CardTitle } from '@tao/ui'
import { BarChart3, TrendingUp, PieChart } from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RPieChart, Pie, Cell,
  BarChart, Bar, Legend,
} from 'recharts'

const COLORS_CHART = [
  'hsl(160, 72%, 46%)', // emerald
  'hsl(38, 92%, 56%)',  // amber
  'hsl(263, 70%, 64%)', // purple
  'hsl(0, 84%, 60%)',   // red
]

export function AnalyticsPage() {
  const { data } = useApp()
  const { skills, goals, achievements } = data

  // Skill growth trend data (merge all skill histories into a timeline)
  const skillTrendData: Record<string, Record<string, number>> = {}
  skills.forEach((skill) => {
    skill.history.forEach(({ date, level }) => {
      if (!skillTrendData[date]) skillTrendData[date] = {}
      skillTrendData[date][skill.name] = level
    })
  })
  const sortedDates = Object.keys(skillTrendData).sort()
  const trendChartData = sortedDates.map((date) => ({
    date: date.slice(5), // "MM-DD"
    ...skillTrendData[date],
  }))

  // Goal completion rate
  const goalStats = [
    { name: '已完成', value: goals.filter((g) => g.status === 'completed').length },
    { name: '进行中', value: goals.filter((g) => g.status === 'in-progress').length },
    { name: '已逾期', value: goals.filter((g) => g.status === 'overdue').length },
  ]

  // Achievement distribution by category
  const categoryLabels: Record<string, string> = {
    learning: '学习成就',
    project: '项目成就',
    personal: '个人突破',
    career: '职业发展',
  }
  const achievementByCategory = ['learning', 'project', 'personal', 'career'].map((cat) => ({
    name: categoryLabels[cat],
    count: achievements.filter((a) => a.category === cat).length,
  }))

  // Monthly activity (achievements per month)
  const monthlyActivity: Record<string, number> = {}
  achievements.forEach((ach) => {
    const m = ach.date.slice(0, 7)
    monthlyActivity[m] = (monthlyActivity[m] || 0) + 1
  })
  const monthlyData = Object.entries(monthlyActivity)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month: month.slice(5) + '月', count }))

  const tooltipStyle = {
    contentStyle: {
      background: 'hsl(224, 40%, 10%)',
      border: '1px solid hsl(224, 20%, 16%)',
      borderRadius: '8px',
      color: 'hsl(213, 31%, 91%)',
      fontSize: '12px',
    },
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">数据分析</h1>
        <p className="text-sm text-muted-foreground mt-1">
          用数据洞察你的成长轨迹
        </p>
      </div>

      {/* Skill Growth Trend */}
      <Card className="border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <TrendingUp className="h-4 w-4 text-emerald" />
            技能成长趋势
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(224, 20%, 16%)" />
                <XAxis
                  dataKey="date"
                  stroke="hsl(218, 11%, 55%)"
                  fontSize={12}
                  tickLine={false}
                />
                <YAxis
                  stroke="hsl(218, 11%, 55%)"
                  fontSize={12}
                  tickLine={false}
                  domain={[0, 100]}
                />
                <Tooltip {...tooltipStyle} />
                <Legend />
                {skills.map((skill, i) => (
                  <Line
                    key={skill.id}
                    type="monotone"
                    dataKey={skill.name}
                    stroke={COLORS_CHART[i % COLORS_CHART.length]}
                    strokeWidth={2}
                    dot={{ fill: COLORS_CHART[i % COLORS_CHART.length], r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Goal Completion Donut */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <PieChart className="h-4 w-4 text-amber" />
              目标完成率
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RPieChart>
                  <Pie
                    data={goalStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, value }) => `${name} ${value}`}
                    labelLine={false}
                  >
                    {goalStats.map((_entry, idx) => (
                      <Cell key={idx} fill={COLORS_CHART[idx % COLORS_CHART.length]} />
                    ))}
                  </Pie>
                  <Tooltip {...tooltipStyle} />
                </RPieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Achievement Distribution */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-4 w-4 text-purple" />
              成就分类分布
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={achievementByCategory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(224, 20%, 16%)" />
                  <XAxis
                    dataKey="name"
                    stroke="hsl(218, 11%, 55%)"
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="hsl(218, 11%, 55%)"
                    fontSize={12}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip {...tooltipStyle} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} name="数量">
                    {achievementByCategory.map((_entry, idx) => (
                      <Cell key={idx} fill={COLORS_CHART[idx % COLORS_CHART.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Activity */}
      <Card className="border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <BarChart3 className="h-4 w-4 text-emerald" />
            月度活跃度
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(224, 20%, 16%)" />
                <XAxis
                  dataKey="month"
                  stroke="hsl(218, 11%, 55%)"
                  fontSize={12}
                  tickLine={false}
                />
                <YAxis
                  stroke="hsl(218, 11%, 55%)"
                  fontSize={12}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="count" fill="hsl(160, 72%, 46%)" radius={[6, 6, 0, 0]} name="成就数" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}