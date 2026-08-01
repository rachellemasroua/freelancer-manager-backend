import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

// GET /api/projects?clientId=xxx - list projects for a client
export async function GET(req: NextRequest) {
  const userId = getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const clientId = req.nextUrl.searchParams.get('clientId')
  if (!clientId) {
    return NextResponse.json({ error: 'clientId is required' }, { status: 400 })
  }

  const client = await prisma.client.findUnique({ where: { id: clientId } })
  if (!client || client.userId !== userId) {
    return NextResponse.json({ error: 'Client not found' }, { status: 404 })
  }

  const projects = await prisma.project.findMany({
    where: { clientId },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ projects })
}

// POST /api/projects - create a project
export async function POST(req: NextRequest) {
  const userId = getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { clientId, name, hourlyRate, deadline } = await req.json()

    if (!clientId || !name || hourlyRate === undefined) {
      return NextResponse.json({ error: 'clientId, name, and hourlyRate are required' }, { status: 400 })
    }

    //Notice hourlyRate === undefined specifically, rather than just !hourlyRate — this matters because 0 is a valid (if unusual)
    //hourly rate, and !0 would incorrectly evaluate as "missing." Checking specifically for undefined avoids that bug.
    
    const client = await prisma.client.findUnique({ where: { id: clientId } })
    if (!client || client.userId !== userId) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 })
    }

    const project = await prisma.project.create({
      data: {
        clientId,
        name,
        hourlyRate,
        deadline: deadline ? new Date(deadline) : null,
        //Notice deadline: deadline ? new Date(deadline) : null — this converts whatever date string Flutter sends (like "2026-08-15") 
        //into an actual JavaScript Date object Prisma expects, or stores null if no deadline was given at all.
      },
    })

    return NextResponse.json({ project })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}