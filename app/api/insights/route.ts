import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '../auth/[...nextauth]/route'

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || !session.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = session.user.id
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const tasks = await prisma.task.findMany({
    where: {
      userId,
      OR: [
        { createdAt: { gte: thirtyDaysAgo } },
        { completedAt: { gte: thirtyDaysAgo } }
      ]
    }
  })

  const hourDistribution: Record<number, number> = {}
  tasks.forEach(task => {
    if (task.completedAt) {
      const hour = new Date(task.completedAt).getHours()
      hourDistribution[hour] = (hourDistribution[hour] || 0) + 1
    }
  })

  const peakHourStr = Object.entries(hourDistribution).sort((a,b) => b[1] - a[1])[0]?.[0]
  const peakHour = peakHourStr ? parseInt(peakHourStr) : null

  const dayDistribution: Record<number, number> = {}
  tasks.forEach(task => {
    if (task.completedAt) {
      const day = new Date(task.completedAt).getDay()
      dayDistribution[day] = (dayDistribution[day] || 0) + 1
    }
  })

  const bestDayStr = Object.entries(dayDistribution).sort((a,b) => b[1] - a[1])[0]?.[0]
  const bestDay = bestDayStr ? parseInt(bestDayStr) : null
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

  const priorityStats = await prisma.task.groupBy({
    by: ['priority'],
    where: { userId },
    _count: { priority: true },
  })

  const suggestions = []
  if (peakHour !== null) {
    suggestions.push({
      type: 'peak_hours',
      message: `🎯 Your peak productivity window is ${peakHour}:00 - ${peakHour + 2}:00`,
      action: 'Block this time for deep work!'
    })
  }

  if (bestDay !== null) {
    suggestions.push({
      type: 'best_day',
      message: `📊 You're most productive on ${dayNames[bestDay]}`,
      action: 'Schedule important tasks for this day'
    })
  }

  const totalTasksLast30 = tasks.length
  const completedLast30 = tasks.filter(t => t.completed).length
  const completionRate = totalTasksLast30 ? (completedLast30 / totalTasksLast30) * 100 : 0

  const streakPref = await prisma.preference.findUnique({
    where: { userId_key: { userId, key: 'current_streak' } }
  })
  const currentStreak = streakPref ? parseInt(streakPref.value) : 0
  const streakBonus = 1 + (currentStreak / 100)

  let consistencyScore = 1
  if (completedLast30 > 0) {
    const dailyCompletions: Record<string, number> = {}
    tasks.forEach(task => {
      if (task.completedAt) {
        const dateKey = new Date(task.completedAt).toDateString()
        dailyCompletions[dateKey] = (dailyCompletions[dateKey] || 0) + 1
      }
    })
    const values = Object.values(dailyCompletions)
    const avg = values.reduce((a,b) => a + b, 0) / values.length
    const variance = values.reduce((a,b) => a + Math.pow(b - avg, 2), 0) / values.length
    consistencyScore = Math.max(0, 1 - (Math.sqrt(variance) / 10))
  }

  const productivityScore = Math.min(100, Math.round(completionRate * streakBonus * consistencyScore))

  return NextResponse.json({
    peakHour: peakHour !== null ? `${peakHour}:00` : null,
    bestDay: bestDay !== null ? dayNames[bestDay] : null,
    priorityStats,
    suggestions,
    productivityScore,
    totalTasks: totalTasksLast30,
    completedTasks: completedLast30,
    completionRate: Math.round(completionRate)
  })
}
