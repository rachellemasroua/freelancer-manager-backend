import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

// GET /api/projects/[id] - get a single project
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const project = await prisma.project.findUnique({
    where: { id },
    include: { client: true, timeEntries: true, invoices: true, expenses: true },
  })

  if (!project || project.client.userId !== userId) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  return NextResponse.json({ project })
}

// PATCH /api/projects/[id] - update a project
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const existing = await prisma.project.findUnique({
    where: { id },
    include: { client: true },
  })
  if (!existing || existing.client.userId !== userId) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  try {
    const body = await req.json()
    const { name, status, hourlyRate, deadline } = body

    const project = await prisma.project.update({
      where: { id },
      data: {
        name,
        status,
        hourlyRate,
        deadline: deadline ? new Date(deadline) : undefined,
      },
    })

    return NextResponse.json({ project })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// DELETE /api/projects/[id] - delete a project
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const existing = await prisma.project.findUnique({
    where: { id },
    include: { client: true },
  })
  if (!existing || existing.client.userId !== userId) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  await prisma.project.delete({ where: { id } })

  return NextResponse.json({ success: true })
}