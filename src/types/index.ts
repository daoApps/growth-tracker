export interface Skill {
  id: string
  name: string
  category: string
  level: number // 0-100
  history: { date: string; level: number }[]
  createdAt: string
  updatedAt: string
}

export interface Goal {
  id: string
  title: string
  description: string
  deadline: string
  progress: number // 0-100
  status: 'in-progress' | 'completed' | 'overdue'
  createdAt: string
  updatedAt: string
}

export type AchievementCategory = 'learning' | 'project' | 'personal' | 'career'

export interface Achievement {
  id: string
  title: string
  description: string
  category: AchievementCategory
  date: string
  createdAt: string
}

export interface AppSettings {
  privacyMode: 'private' | 'public'
  displayName: string
  bio: string
}

export interface AppData {
  skills: Skill[]
  goals: Goal[]
  achievements: Achievement[]
  settings: AppSettings
}