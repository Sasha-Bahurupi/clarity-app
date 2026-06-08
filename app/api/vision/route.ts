import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '../auth/[...nextauth]/route'
import fs from 'fs'
import path from 'path'

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || !session.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = session.user.id
  const visionItems = await prisma.visionItem.findMany({
    where: { userId },
    orderBy: { position: 'asc' }
  })
  
  return NextResponse.json(visionItems)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || !session.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = session.user.id
  const { imageBase64, caption, position } = await req.json()

  // Local file saving for base64 image
  let imageUrl = ''
  if (imageBase64) {
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "")
    const buffer = Buffer.from(base64Data, 'base64')
    const fileName = `${userId}-${Date.now()}.png`
    
    // Ensure directory exists
    const dirPath = path.join(process.cwd(), 'public', 'uploads', 'vision')
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true })
    }
    
    const filePath = path.join(dirPath, fileName)
    fs.writeFileSync(filePath, buffer)
    imageUrl = `/uploads/vision/${fileName}`
  }

  const visionItem = await prisma.visionItem.create({
    data: {
      userId,
      imageUrl,
      caption,
      position: position || 0
    }
  })

  return NextResponse.json(visionItem, { status: 201 })
}
