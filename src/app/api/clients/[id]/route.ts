import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

// GET /api/clients/[id] - get a single client
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params  //Unwraps the promise to get the actual client ID string out of the URL

  const client = await prisma.client.findUnique({
    where: { id },
    include: { projects: true, invoices: true }, //get an array of client's projects and invoices nested inside the response
  })

  if (!client || client.userId !== userId) {
    return NextResponse.json({ error: 'Client not found' }, { status: 404 })
  }

  return NextResponse.json({ client })
}

// PATCH /api/clients/[id] - update a client
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const existing = await prisma.client.findUnique({ where: { id } })
  if (!existing || existing.userId !== userId) {
    return NextResponse.json({ error: 'Client not found' }, { status: 404 })
  }

  try {
    const body = await req.json()
    const { name, email, company, status } = body

    const client = await prisma.client.update({
      where: { id },
      data: { name, email, company, status },
    })

    return NextResponse.json({ client })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// DELETE /api/clients/[id] - delete a client
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const existing = await prisma.client.findUnique({ where: { id } })
  if (!existing || existing.userId !== userId) {
    return NextResponse.json({ error: 'Client not found' }, { status: 404 })
  }

  await prisma.client.delete({ where: { id } })

  return NextResponse.json({ success: true })
}