import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import type { AppData, Skill, Goal, Achievement, AppSettings } from '@/types'
import { loadData, saveData, createSkill, createGoal, createAchievement } from '@/lib/storage'

interface AppContextType {
  data: AppData
  // Skills
  addSkill: (name: string, category: string, level: number) => void
  updateSkillLevel: (id: string, level: number) => void
  deleteSkill: (id: string) => void
  // Goals
  addGoal: (title: string, description: string, deadline: string) => void
  updateGoalProgress: (id: string, progress: number) => void
  completeGoal: (id: string) => void
  deleteGoal: (id: string) => void
  // Achievements
  addAchievement: (title: string, description: string, category: Achievement['category'], date: string) => void
  deleteAchievement: (id: string) => void
  // Settings
  updateSettings: (settings: Partial<AppSettings>) => void
  // Data management
  replaceData: (data: AppData) => void
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(loadData)

  useEffect(() => {
    saveData(data)
  }, [data])

  // Check for overdue goals
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]
    const updated = { ...data }
    let changed = false
    updated.goals = data.goals.map((g) => {
      if (g.status === 'in-progress' && g.deadline < today) {
        changed = true
        return { ...g, status: 'overdue' as const }
      }
      return g
    })
    if (changed) setData(updated)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const addSkill = useCallback((name: string, category: string, level: number) => {
    setData((prev) => ({
      ...prev,
      skills: [...prev.skills, createSkill(name, category, level)],
    }))
  }, [])

  const updateSkillLevel = useCallback((id: string, level: number) => {
    const today = new Date().toISOString().split('T')[0]
    setData((prev) => ({
      ...prev,
      skills: prev.skills.map((s) =>
        s.id === id
          ? {
              ...s,
              level,
              history: [...s.history.filter((h) => h.date !== today), { date: today, level }],
              updatedAt: new Date().toISOString(),
            }
          : s
      ),
    }))
  }, [])

  const deleteSkill = useCallback((id: string) => {
    setData((prev) => ({ ...prev, skills: prev.skills.filter((s) => s.id !== id) }))
  }, [])

  const addGoal = useCallback((title: string, description: string, deadline: string) => {
    setData((prev) => ({
      ...prev,
      goals: [...prev.goals, createGoal(title, description, deadline)],
    }))
  }, [])

  const updateGoalProgress = useCallback((id: string, progress: number) => {
    setData((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === id
          ? {
              ...g,
              progress: Math.min(100, Math.max(0, progress)),
              status: progress >= 100 ? 'completed' as const : g.status === 'completed' ? 'in-progress' as const : g.status,
              updatedAt: new Date().toISOString(),
            }
          : g
      ),
    }))
  }, [])

  const completeGoal = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === id
          ? { ...g, progress: 100, status: 'completed' as const, updatedAt: new Date().toISOString() }
          : g
      ),
    }))
  }, [])

  const deleteGoal = useCallback((id: string) => {
    setData((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== id) }))
  }, [])

  const addAchievement = useCallback(
    (title: string, description: string, category: Achievement['category'], date: string) => {
      setData((prev) => ({
        ...prev,
        achievements: [createAchievement(title, description, category, date), ...prev.achievements],
      }))
    },
    []
  )

  const deleteAchievement = useCallback((id: string) => {
    setData((prev) => ({ ...prev, achievements: prev.achievements.filter((a) => a.id !== id) }))
  }, [])

  const updateSettings = useCallback((settings: Partial<AppSettings>) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...settings } }))
  }, [])

  const replaceData = useCallback((newData: AppData) => {
    setData(newData)
  }, [])

  return (
    <AppContext.Provider
      value={{
        data,
        addSkill,
        updateSkillLevel,
        deleteSkill,
        addGoal,
        updateGoalProgress,
        completeGoal,
        deleteGoal,
        addAchievement,
        deleteAchievement,
        updateSettings,
        replaceData,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}