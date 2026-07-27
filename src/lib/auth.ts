import { NextRequest } from 'next/server'
import jwt from 'jsonwebtoken'

export function getUserIdFromRequest(req: NextRequest): string | null {
  const authHeader = req.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }

  const token = authHeader.split(' ')[1]

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string }
    return decoded.userId
  } catch {
    return null
  }
}

//This expects Flutter (and our tests) to send the token like this in every request:
//Authorization: Bearer <the_jwt_token>