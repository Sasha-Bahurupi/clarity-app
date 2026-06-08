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
  const tasks = await prisma.task.findMany({
    where: { userId },
    orderBy: { deadline: 'asc' }
  })
  
  return NextResponse.json(tasks)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || !session.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = session.user.id
  const body = await req.json()
  const { title, deadline, reminderTime, priority, category } = body

  const task = await prisma.task.create({
    data: {
      userId,
      title,
      deadline: deadline ? new Date(deadline) : null,
      reminderTime: reminderTime ? new Date(reminderTime) : null,
      priority: priority || 'Medium',
      category: category || 'Other',
    }
  })

  return NextResponse.json(task, { status: 201 })
}
