import { useState } from 'react'
import { useApp } from '@/context/AppContext'
import { Card, CardContent, CardHeader, CardTitle, Button } from '@tao/ui'
import { ProgressBar } from '@/components/ui/progress-bar'
import { Modal } from '@/components/ui/modal'
import { Plus, Trash2, TrendingUp, Pencil } from 'lucide-react'
import { toast } from 'sonner'

const SKILL_CATEGORIES = ['前端开发', '后端开发', '设计', '架构', '运维', '数据科学', '软技能', '其他']

export function SkillsPage() {
  const { data, addSkill, updateSkillLevel, deleteSkill } = useApp()
  const { skills } = data
  const [showAdd, setShowAdd] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newName, setNewName] = useState('')
  const [newCategory, setNewCategory] = useState(SKILL_CATEGORIES[0])
  const [newLevel, setNewLevel] = useState(10)
  const [editLevel, setEditLevel] = useState(0)
  const [filter, setFilter] = useState('全部')

  const categories = ['全部', ...Array.from(new Set(skills.map((s) => s.category)))]
  const filtered = filter === '全部' ? skills : skills.filter((s) => s.category === filter)

  function handleAdd() {
    if (!newName.trim()) {
      toast.error('请输入技能名称')
      return
    }
    addSkill(newName.trim(), newCategory, newLevel)
    toast.success(`技能「${newName.trim()}」已添加`)
    setNewName('')
    setNewLevel(10)
    setShowAdd(false)
  }

  function handleUpdateLevel(id: string) {
    updateSkillLevel(id, editLevel)
    toast.success('技能等级已更新')
    setEditingId(null)
  }

  function handleDelete(id: string, name: string) {
    deleteSkill(id)
    toast.success(`技能「${name}」已删除`)
  }

  function openEdit(id: string, currentLevel: number) {
    setEditingId(id)
    setEditLevel(currentLevel)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">技能追踪</h1>
          <p className="text-sm text-muted-foreground mt-1">
            管理你的技能树，记录成长轨迹
          </p>
        </div>
        <Button variant="emerald" onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4 mr-2" />
          添加技能
        </Button>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-smooth ${
              filter === cat
                ? 'bg-emerald text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Skills Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((skill, i) => (
          <Card
            key={skill.id}
            className="hover:shadow-elevated border-border/50 opacity-0 animate-fade-in group"
            style={{ animationDelay: `${i * 0.06}s` }}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-base">{skill.name}</CardTitle>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground mt-1 inline-block">
                    {skill.category}
                  </span>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-smooth">
                  <button
                    onClick={() => openEdit(skill.id, skill.level)}
                    className="p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground transition-smooth"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(skill.id, skill.name)}
                    className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-smooth"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-foreground">{skill.level}%</span>
                {skill.history.length >= 2 && (
                  <div className="flex items-center gap-1 text-emerald">
                    <TrendingUp className="h-3.5 w-3.5" />
                    <span className="text-xs font-medium">
                      +{skill.level - skill.history[0].level}
                    </span>
                  </div>
                )}
              </div>
              <ProgressBar
                value={skill.level}
                showLabel={false}
                size="md"
                colorClass={
                  skill.level >= 70
                    ? 'gradient-emerald'
                    : skill.level >= 40
                      ? 'gradient-amber'
                      : 'gradient-purple'
                }
              />
              {/* Mini sparkline */}
              {skill.history.length >= 2 && (
                <div className="flex items-end gap-0.5 h-8">
                  {skill.history.slice(-8).map((h, idx) => (
                    <div
                      key={idx}
                      className="flex-1 rounded-t-sm gradient-emerald opacity-70"
                      style={{ height: `${Math.max(4, (h.level / 100) * 32)}px` }}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-sm">还没有技能记录，点击「添加技能」开始吧</p>
        </div>
      )}

      {/* Add Skill Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="添加新技能">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground">技能名称</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="如：React、Python、公开演讲"
              className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">分类</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">
              当前熟练度: {newLevel}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={newLevel}
              onChange={(e) => setNewLevel(Number(e.target.value))}
              className="mt-1.5 w-full accent-emerald"
            />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="outline" onClick={() => setShowAdd(false)}>取消</Button>
            <Button variant="emerald" onClick={handleAdd}>添加</Button>
          </div>
        </div>
      </Modal>

      {/* Edit Level Modal */}
      <Modal
        open={editingId !== null}
        onClose={() => setEditingId(null)}
        title="更新技能等级"
      >
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground">
              新的熟练度: {editLevel}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={editLevel}
              onChange={(e) => setEditLevel(Number(e.target.value))}
              className="mt-1.5 w-full accent-emerald"
            />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="outline" onClick={() => setEditingId(null)}>取消</Button>
            <Button variant="emerald" onClick={() => editingId && handleUpdateLevel(editingId)}>
              更新
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}