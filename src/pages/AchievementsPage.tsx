import { useState } from 'react'
import { useApp } from '@/context/AppContext'
import { Card, CardContent, Button } from '@tao/ui'
import { Modal } from '@/components/ui/modal'
import { Plus, Trash2, Trophy, BookOpen, Rocket, User, Briefcase } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import type { AchievementCategory } from '@/types'

const categoryConfig: Record<AchievementCategory, { label: string; emoji: string; icon: typeof BookOpen; colorClass: string }> = {
  learning: { label: '学习成就', emoji: '📚', icon: BookOpen, colorClass: 'bg-emerald-muted text-emerald' },
  project: { label: '项目成就', emoji: '🚀', icon: Rocket, colorClass: 'bg-amber-muted text-amber' },
  personal: { label: '个人突破', emoji: '💪', icon: User, colorClass: 'bg-purple-muted text-purple' },
  career: { label: '职业发展', emoji: '💼', icon: Briefcase, colorClass: 'bg-secondary text-foreground' },
}

const CATEGORIES: AchievementCategory[] = ['learning', 'project', 'personal', 'career']

export function AchievementsPage() {
  const { data, addAchievement, deleteAchievement } = useApp()
  const { achievements } = data
  const [showAdd, setShowAdd] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newCategory, setNewCategory] = useState<AchievementCategory>('learning')
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0])
  const [filter, setFilter] = useState<string>('全部')

  const filtered = filter === '全部'
    ? achievements
    : achievements.filter((a) => a.category === filter)

  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date))

  // Group by month
  const grouped: Record<string, typeof achievements> = {}
  for (const ach of sorted) {
    const month = ach.date.slice(0, 7) // "2026-03"
    if (!grouped[month]) grouped[month] = []
    grouped[month].push(ach)
  }

  function handleAdd() {
    if (!newTitle.trim()) { toast.error('请输入成就标题'); return }
    addAchievement(newTitle.trim(), newDesc.trim(), newCategory, newDate)
    toast.success(`成就「${newTitle.trim()}」已记录 🎉`)
    setNewTitle(''); setNewDesc(''); setNewDate(new Date().toISOString().split('T')[0])
    setShowAdd(false)
  }

  function handleDelete(id: string, title: string) {
    deleteAchievement(id)
    toast.success(`成就「${title}」已删除`)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">成就记录</h1>
          <p className="text-sm text-muted-foreground mt-1">
            记录每一个值得铭记的里程碑
          </p>
        </div>
        <Button variant="purple" onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4 mr-2" />
          记录成就
        </Button>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilter('全部')}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-smooth ${
            filter === '全部'
              ? 'bg-purple text-primary-foreground'
              : 'bg-secondary text-muted-foreground hover:text-foreground'
          }`}
        >
          全部 ({achievements.length})
        </button>
        {CATEGORIES.map((cat) => {
          const config = categoryConfig[cat]
          const count = achievements.filter((a) => a.category === cat).length
          return (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-smooth flex items-center gap-1 ${
                filter === cat
                  ? 'bg-purple text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              {config.emoji} {config.label} ({count})
            </button>
          )
        })}
      </div>

      {/* Timeline */}
      {Object.entries(grouped).map(([month, achs]) => (
        <div key={month}>
          <h3 className="text-sm font-semibold text-muted-foreground mb-4 flex items-center gap-2">
            <div className="h-px flex-1 bg-border" />
            <span>{month.replace('-', '年') + '月'}</span>
            <div className="h-px flex-1 bg-border" />
          </h3>
          <div className="space-y-3">
            {achs.map((ach, i) => {
              const config = categoryConfig[ach.category]
              return (
                <Card
                  key={ach.id}
                  className="border-border/50 hover:shadow-elevated opacity-0 animate-fade-in group"
                  style={{ animationDelay: `${i * 0.06}s` }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      {/* Category icon */}
                      <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${config.colorClass}`}>
                        <span className="text-lg">{config.emoji}</span>
                      </div>
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-semibold text-foreground">{ach.title}</h4>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${config.colorClass}`}>
                            {config.label}
                          </span>
                        </div>
                        {ach.description && (
                          <p className="text-sm text-muted-foreground mt-1">{ach.description}</p>
                        )}
                        <p className="text-xs text-muted-foreground/60 mt-2">
                          {format(new Date(ach.date), 'yyyy年M月d日')}
                        </p>
                      </div>
                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(ach.id, ach.title)}
                        className="p-1.5 rounded-md opacity-0 group-hover:opacity-100 hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-smooth shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      ))}

      {sorted.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Trophy className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-sm">还没有成就记录，点击「记录成就」开始吧</p>
        </div>
      )}

      {/* Add Achievement Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="记录新成就">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground">成就标题</label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="如：获得 AWS 认证"
              className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">描述</label>
            <textarea
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="描述这个成就..."
              rows={3}
              className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">分类</label>
            <div className="grid grid-cols-2 gap-2 mt-1.5">
              {CATEGORIES.map((cat) => {
                const config = categoryConfig[cat]
                return (
                  <button
                    key={cat}
                    onClick={() => setNewCategory(cat)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-smooth border ${
                      newCategory === cat
                        ? 'border-purple bg-purple-muted text-foreground'
                        : 'border-border bg-background text-muted-foreground hover:border-purple/50'
                    }`}
                  >
                    <span>{config.emoji}</span>
                    <span>{config.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">日期</label>
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="outline" onClick={() => setShowAdd(false)}>取消</Button>
            <Button variant="purple" onClick={handleAdd}>记录</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}