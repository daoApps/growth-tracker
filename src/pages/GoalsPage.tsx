import { useState } from 'react'
import { useApp } from '@/context/AppContext'
import { Card, CardContent, CardHeader, CardTitle, Button } from '@tao/ui'
import { CircularProgress } from '@/components/ui/circular-progress'
import { Modal } from '@/components/ui/modal'
import { Plus, Trash2, CheckCircle2, Clock, AlertTriangle, Target } from 'lucide-react'
import { toast } from 'sonner'
import { format, differenceInDays } from 'date-fns'

const statusConfig = {
  'in-progress': { label: '进行中', icon: Clock, colorClass: 'text-amber bg-amber-muted' },
  completed: { label: '已完成', icon: CheckCircle2, colorClass: 'text-emerald bg-emerald-muted' },
  overdue: { label: '已逾期', icon: AlertTriangle, colorClass: 'text-destructive bg-destructive/10' },
}

export function GoalsPage() {
  const { data, addGoal, updateGoalProgress, completeGoal, deleteGoal } = useApp()
  const { goals } = data
  const [showAdd, setShowAdd] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editProgress, setEditProgress] = useState(0)
  const [newTitle, setNewTitle] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newDeadline, setNewDeadline] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('全部')

  const filteredGoals = statusFilter === '全部'
    ? goals
    : goals.filter((g) => g.status === statusFilter)

  function handleAdd() {
    if (!newTitle.trim()) { toast.error('请输入目标标题'); return }
    if (!newDeadline) { toast.error('请设置截止日期'); return }
    addGoal(newTitle.trim(), newDesc.trim(), newDeadline)
    toast.success(`目标「${newTitle.trim()}」已创建`)
    setNewTitle(''); setNewDesc(''); setNewDeadline('')
    setShowAdd(false)
  }

  function handleUpdateProgress(id: string) {
    updateGoalProgress(id, editProgress)
    toast.success('进度已更新')
    setEditingId(null)
  }

  function handleComplete(id: string, title: string) {
    completeGoal(id)
    toast.success(`恭喜完成目标「${title}」! 🎉`)
  }

  function handleDelete(id: string, title: string) {
    deleteGoal(id)
    toast.success(`目标「${title}」已删除`)
  }

  function openEditProgress(id: string, progress: number) {
    setEditingId(id)
    setEditProgress(progress)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">目标管理</h1>
          <p className="text-sm text-muted-foreground mt-1">
            设定目标，追踪进度，实现突破
          </p>
        </div>
        <Button variant="amber" onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4 mr-2" />
          新建目标
        </Button>
      </div>

      {/* Status Filter */}
      <div className="flex gap-2">
        {['全部', 'in-progress', 'completed', 'overdue'].map((status) => {
          const label = status === '全部' ? '全部' : statusConfig[status as keyof typeof statusConfig]?.label
          return (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-smooth ${
                statusFilter === status
                  ? 'bg-amber text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredGoals.map((goal, i) => {
          const sc = statusConfig[goal.status]
          const daysLeft = differenceInDays(new Date(goal.deadline), new Date())
          return (
            <Card
              key={goal.id}
              className="hover:shadow-elevated border-border/50 opacity-0 animate-fade-in"
              style={{ animationDelay: `${i * 0.06}s` }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1 mr-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${sc.colorClass}`}>
                        <sc.icon className="h-3 w-3" />
                        {sc.label}
                      </span>
                    </div>
                    <CardTitle className="text-base leading-tight">{goal.title}</CardTitle>
                  </div>
                  <CircularProgress
                    value={goal.progress}
                    size={64}
                    strokeWidth={5}
                    colorClass={
                      goal.status === 'completed'
                        ? 'stroke-emerald'
                        : goal.status === 'overdue'
                          ? 'stroke-destructive'
                          : 'stroke-amber'
                    }
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {goal.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">{goal.description}</p>
                )}
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    截止: {format(new Date(goal.deadline), 'yyyy/MM/dd')}
                  </span>
                  {goal.status !== 'completed' && (
                    <span className={daysLeft <= 7 ? 'text-destructive font-medium' : ''}>
                      {daysLeft > 0 ? `剩余 ${daysLeft} 天` : '已过期'}
                    </span>
                  )}
                </div>
                <div className="flex gap-2 pt-1">
                  {goal.status !== 'completed' && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditProgress(goal.id, goal.progress)}
                      >
                        更新进度
                      </Button>
                      <Button
                        variant="emerald"
                        size="sm"
                        onClick={() => handleComplete(goal.id, goal.title)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                        完成
                      </Button>
                    </>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(goal.id, goal.title)}
                    className="text-muted-foreground hover:text-destructive ml-auto"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredGoals.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Target className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-sm">暂无目标记录，点击「新建目标」开始吧</p>
        </div>
      )}

      {/* Add Goal Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="新建目标">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground">目标标题</label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="如：通过 PMP 认证"
              className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">描述</label>
            <textarea
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="详细描述你的目标..."
              rows={3}
              className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">截止日期</label>
            <input
              type="date"
              value={newDeadline}
              onChange={(e) => setNewDeadline(e.target.value)}
              className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="outline" onClick={() => setShowAdd(false)}>取消</Button>
            <Button variant="amber" onClick={handleAdd}>创建</Button>
          </div>
        </div>
      </Modal>

      {/* Edit Progress Modal */}
      <Modal
        open={editingId !== null}
        onClose={() => setEditingId(null)}
        title="更新目标进度"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-center">
            <CircularProgress value={editProgress} size={100} strokeWidth={7} colorClass="stroke-amber" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">
              当前进度: {editProgress}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={editProgress}
              onChange={(e) => setEditProgress(Number(e.target.value))}
              className="mt-1.5 w-full accent-amber"
            />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="outline" onClick={() => setEditingId(null)}>取消</Button>
            <Button variant="amber" onClick={() => editingId && handleUpdateProgress(editingId)}>
              保存
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}