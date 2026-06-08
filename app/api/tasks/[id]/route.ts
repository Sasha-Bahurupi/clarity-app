import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '../../auth/[...nextauth]/route'

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session || !session.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const userId = session.user.id

  const existingTask = await prisma.task.findFirst({
    where: { id, userId }
  })

  if (!existingTask) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 })
  }

  const body = await req.json()
  const { completed, title, deadline, priority, category } = body

  const updatedTask = await prisma.task.update({
    where: { id },
    data: {
      completed: completed !== undefined ? completed : existingTask.completed,
      completedAt: completed && !existingTask.completed ? new Date() : (completed === false ? null : existingTask.completedAt),
      title: title !== undefined ? title : existingTask.title,
      deadline: deadline !== undefined ? (deadline ? new Date(deadline) : null) : existingTask.deadline,
      priority: priority !== undefined ? priority : existingTask.priority,
      category: category !== undefined ? category : existingTask.category,
    }
  })

  if (completed && !existingTask.completed) {
    await awardPoints(userId, 10)
    await updateStreak(userId, new Date())
  }

  return NextResponse.json(updatedTask)
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session || !session.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const userId = session.user.id

  const existingTask = await prisma.task.findFirst({
    where: { id, userId }
  })

  if (!existingTask) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 })
  }

  await prisma.task.delete({ where: { id } })
  return new NextResponse(null, { status: 204 })
}

// Helpers
async function awardPoints(userId: string, points: number) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const streak = await prisma.streak.findUnique({
    where: { userId_date: { userId, date: today } }
  })
  
  if (streak) {
    await prisma.streak.update({
      where: { id: streak.id },
      data: { dailyPoints: { increment: points } }
    })
  } else {
    await prisma.streak.create({
      data: { userId, date: today, dailyPoints: points }
    })
  }
}

async function updateStreak(userId: string, date: Date) {
  const completions = await prisma.task.findMany({
    where: {
      userId,
      completed: true,
      completedAt: { not: null }
    },
    select: { completedAt: true }
  })
  
  const dates = completions.map(c => new Date(c.completedAt!).toDateString())
  const uniqueDates = [...new Set(dates)]
  
  let streak = 0
  let currentDate = new Date()
  currentDate.setHours(0, 0, 0, 0)
  
  while (uniqueDates.includes(currentDate.toDateString())) {
    streak++
    currentDate.setDate(currentDate.getDate() - 1)
  }
  
  await prisma.preference.upsert({
    where: { userId_key: { userId, key: 'current_streak' } },
    update: { value: streak.toString() },
    create: { userId, key: 'current_streak', value: streak.toString() }
  })
}
