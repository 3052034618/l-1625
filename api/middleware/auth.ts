import { type Request, type Response, type NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import type { User, Role, ApiResponse } from '../types/index.js'
import { users } from '../data/mockData.js'

export interface AuthRequest extends Request {
  user?: User
}

const JWT_SECRET = process.env.JWT_SECRET || 'birthday-management-secret-key'
const JWT_EXPIRES_IN = '7d'

export function generateToken(user: User): string {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role,
      employeeId: user.employeeId,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN },
  )
}

export function verifyToken(token: string): User | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      id: string
      username: string
      role: Role
      employeeId: string
    }
    const user = users.find((u) => u.id === decoded.id)
    return user || null
  } catch {
    return null
  }
}

export function authMiddleware(
  req: AuthRequest,
  res: Response<ApiResponse>,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      code: 401,
      message: '未提供认证令牌',
      data: null,
    })
    return
  }

  const token = authHeader.split(' ')[1]
  const user = verifyToken(token)

  if (!user) {
    res.status(401).json({
      code: 401,
      message: '认证令牌无效或已过期',
      data: null,
    })
    return
  }

  req.user = user
  next()
}

export function requireRole(...roles: Role[]) {
  return (
    req: AuthRequest,
    res: Response<ApiResponse>,
    next: NextFunction,
  ): void => {
    if (!req.user) {
      res.status(401).json({
        code: 401,
        message: '用户未认证',
        data: null,
      })
      return
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        code: 403,
        message: '权限不足，无法执行此操作',
        data: null,
      })
      return
    }

    next()
  }
}

export function hashPassword(password: string): string {
  const bcrypt = require('bcryptjs')
  return bcrypt.hashSync(password, 10)
}

export function comparePassword(password: string, hash: string): boolean {
  const bcrypt = require('bcryptjs')
  return bcrypt.compareSync(password, hash)
}
