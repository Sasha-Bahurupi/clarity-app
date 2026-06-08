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

  const streaks = await prisma.streak.findMany({
    where: {
      userId,
      date: { gte: thirtyDaysAgo }
    },
    orderBy: { date: 'asc' }
  })

  const currentStreakPref = await prisma.preference.findUnique({
    where: { userId_key: { userId, key: 'current_streak' } }
  })

  const allStreaks = await prisma.streak.findMany({
    where: { userId },
    select: { dailyPoints: true }
  })

  const totalPoints = allStreaks.reduce((sum, s) => sum + s.dailyPoints, 0)

  return NextResponse.json({
    calendar: streaks,
    currentStreak: currentStreakPref ? parseInt(currentStreakPref.value) : 0,
    totalPoints,
    longestStreak: 0
  })
}
