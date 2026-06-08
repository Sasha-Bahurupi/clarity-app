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

  const powerUps = await prisma.powerUp.findMany({
    where: {
      userId,
      OR: [
        { usedDate: null },
        { expiresDate: { gt: new Date() } }
      ]
    }
  })

  const inventory = powerUps.reduce((acc, p) => {
    acc[p.type] = (acc[p.type] || 0) + p.quantity
    return acc
  }, {} as Record<string, number>)

  return NextResponse.json(inventory)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || !session.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = session.user.id
  const { type, action, taskId } = await req.json()

  const powerUp = await prisma.powerUp.findFirst({
    where: {
      userId,
      type,
      usedDate: null,
      expiresDate: { gt: new Date() }
    }
  })

  if (!powerUp || powerUp.quantity === 0) {
    return NextResponse.json({ error: 'No power-ups available' }, { status: 400 })
  }

  let result = {}

  switch (type) {
    case 'FOCUS_POTION':
      result = { message: 'Focus Potion activated! 25-minute timer started.' }
      break
      
    case 'TIME_FREEZE':
      if (!taskId) return NextResponse.json({ error: 'taskId required' }, { status: 400 })
      const task = await prisma.task.findFirst({
        where: { id: taskId, userId }
      })
      if (!task) return NextResponse.json({ error: 'Task not found' }, { status: 404 })
      
      if (task.deadline) {
        const newDeadline = new Date(task.deadline)
        newDeadline.setDate(newDeadline.getDate() + 2)
        await prisma.task.update({
          where: { id: taskId },
          data: { deadline: newDeadline }
        })
        result = { message: `Deadline extended to ${newDeadline.toLocaleDateString()}` }
      }
      break
      
    case 'CLARITY_BOOST':
      const hardestTask = await prisma.task.findFirst({
        where: {
          userId,
          completed: false,
          deadline: { not: null }
        },
        orderBy: [
          { priority: 'desc' },
          { deadline: 'asc' }
        ]
      })
      result = {
        message: 'Clarity Boost activated!',
        suggestion: `Focus on "${hardestTask?.title || 'a task'}" - it's your highest priority task`,
        task: hardestTask
      }
      break
  }

  await prisma.powerUp.update({
    where: { id: powerUp.id },
    data: { usedDate: new Date() }
  })

  return NextResponse.json(result)
}
