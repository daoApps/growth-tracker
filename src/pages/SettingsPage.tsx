import { useState, useRef } from 'react'
import { useApp } from '@/context/AppContext'
import { Card, CardContent, CardHeader, CardTitle, Button } from '@tao/ui'
import {
  Settings, Shield, Download, Upload, User, Eye, EyeOff, Save,
} from 'lucide-react'
import { toast } from 'sonner'
import { exportData, importData } from '@/lib/storage'

export function SettingsPage() {
  const { data, updateSettings, replaceData } = useApp()
  const { settings } = data
  const [displayName, setDisplayName] = useState(settings.displayName)
  const [bio, setBio] = useState(settings.bio)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleSaveProfile() {
    updateSettings({ displayName: displayName.trim(), bio: bio.trim() })
    toast.success('个人资料已保存')
  }

  function handleTogglePrivacy() {
    const newMode = settings.privacyMode === 'private' ? 'public' : 'private'
    updateSettings({ privacyMode: newMode })
    toast.success(newMode === 'private' ? '已切换为私密模式' : '已切换为公开模式')
  }

  function handleExport() {
    const json = exportData(data)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `growth-tracker-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('数据已导出')
  }

  function handleImport() {
    fileInputRef.current?.click()
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      const imported = importData(text)
      if (imported) {
        replaceData(imported)
        setDisplayName(imported.settings.displayName)
        setBio(imported.settings.bio)
        toast.success('数据已成功导入')
      } else {
        toast.error('导入失败，文件格式不正确')
      }
    }
    reader.readAsText(file)
    // Reset input
    e.target.value = ''
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">设置</h1>
        <p className="text-sm text-muted-foreground mt-1">
          管理你的个人资料和隐私设置
        </p>
      </div>

      {/* Profile Settings */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-4 w-4 text-emerald" />
            个人资料
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground">显示名称</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">个人简介</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>
          <Button variant="emerald" onClick={handleSaveProfile}>
            <Save className="h-4 w-4 mr-2" />
            保存资料
          </Button>
        </CardContent>
      </Card>

      {/* Privacy */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="h-4 w-4 text-purple" />
            隐私控制
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 border border-border/50">
            <div className="flex items-center gap-3">
              {settings.privacyMode === 'private' ? (
                <div className="h-10 w-10 rounded-lg bg-purple-muted flex items-center justify-center">
                  <EyeOff className="h-5 w-5 text-purple" />
                </div>
              ) : (
                <div className="h-10 w-10 rounded-lg bg-emerald-muted flex items-center justify-center">
                  <Eye className="h-5 w-5 text-emerald" />
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-foreground">
                  {settings.privacyMode === 'private' ? '私密模式' : '公开模式'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {settings.privacyMode === 'private'
                    ? '仅你本人可以查看成长数据'
                    : '你的成长数据可作为作品集公开展示'}
                </p>
              </div>
            </div>
            <Button
              variant={settings.privacyMode === 'private' ? 'outline' : 'emerald'}
              size="sm"
              onClick={handleTogglePrivacy}
            >
              {settings.privacyMode === 'private' ? '切换为公开' : '切换为私密'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Settings className="h-4 w-4 text-amber" />
            数据管理
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 border border-border/50">
            <div>
              <p className="text-sm font-medium text-foreground">导出数据</p>
              <p className="text-xs text-muted-foreground">
                将所有数据导出为 JSON 文件作为备份
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              导出
            </Button>
          </div>
          <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 border border-border/50">
            <div>
              <p className="text-sm font-medium text-foreground">导入数据</p>
              <p className="text-xs text-muted-foreground">
                从 JSON 备份文件恢复数据（将覆盖当前数据）
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={handleImport}>
              <Upload className="h-4 w-4 mr-2" />
              导入
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Storage info */}
          <div className="p-4 rounded-lg bg-secondary/30 border border-border/30">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">技能记录</span>
              <span className="font-medium text-foreground">{data.skills.length} 项</span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-muted-foreground">目标记录</span>
              <span className="font-medium text-foreground">{data.goals.length} 项</span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-muted-foreground">成就记录</span>
              <span className="font-medium text-foreground">{data.achievements.length} 项</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}