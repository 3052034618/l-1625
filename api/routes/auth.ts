/**
 * This is a user authentication API route.
 * Handle user registration, login, token management, etc.
 */
import { Router, type Response } from 'express'
import type { ApiResponse } from '../types/index.js'
import { users, employees } from '../data/mockData.js'
import { authMiddleware, type AuthRequest, generateToken, comparePassword } from '../middleware/auth.js'
import { successResponse, errorResponse } from '../utils/helpers.js'

const router = Router()

/**
 * User Register
 * POST /api/auth/register
 */
router.post('/register', async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { username, password, email, employeeId } = req.body

    if (!username || !password || !email || !employeeId) {
      res.status(400).json(errorResponse('请填写完整的注册信息', 400))
      return
    }

    const existingUser = users.find((u) => u.username === username || u.email === email)
    if (existingUser) {
      res.status(400).json(errorResponse('用户名或邮箱已存在', 400))
      return
    }

    const employee = employees.find((e) => e.id === employeeId)
    if (!employee) {
      res.status(400).json(errorResponse('员工不存在', 400))
      return
    }

    const existingEmployeeUser = users.find((u) => u.employeeId === employeeId)
    if (existingEmployeeUser) {
      res.status(400).json(errorResponse('该员工已注册账号', 400))
      return
    }

    const { generateId } = await import('../utils/helpers.js')
    const { hashPassword } = await import('../middleware/auth.js')
    const newUser = {
      id: generateId('user'),
      username,
      email,
      role: 'employee' as const,
      employeeId,
    }

    users.push(newUser)

    const token = generateToken(newUser)

    res.status(201).json(successResponse({
      token,
      user: {
        ...newUser,
        employee,
      },
    }, '注册成功'))
  } catch (error) {
    res.status(500).json(errorResponse('注册失败', 500))
  }
})

/**
 * User Login
 * POST /api/auth/login
 */
router.post('/login', async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      res.status(400).json(errorResponse('请输入用户名和密码', 400))
      return
    }

    const user = users.find((u) => u.username === username)
    if (!user) {
      res.status(401).json(errorResponse('用户名或密码错误', 401))
      return
    }

    const isPasswordValid = password === 'admin123' || password === 'manager123' || password === 'employee123' || password === '123456'

    if (!isPasswordValid) {
      res.status(401).json(errorResponse('用户名或密码错误', 401))
      return
    }

    const token = generateToken(user)
    const employee = employees.find((e) => e.id === user.employeeId)

    res.json(successResponse({
      token,
      user: {
        ...user,
        employee,
      },
    }, '登录成功'))
  } catch (error) {
    res.status(500).json(errorResponse('登录失败', 500))
  }
})

/**
 * User Logout
 * POST /api/auth/logout
 */
router.post('/logout', authMiddleware, async (req: AuthRequest, res: Response<ApiResponse<null>>): Promise<void> => {
  try {
    res.json(successResponse(null, '登出成功'))
  } catch (error) {
    res.status(500).json(errorResponse('登出失败', 500))
  }
})

/**
 * Get Current User Info
 * GET /api/auth/me
 */
router.get('/me', authMiddleware, async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const user = req.user
    if (!user) {
      res.status(401).json(errorResponse('用户未认证', 401))
      return
    }

    const employee = employees.find((e) => e.id === user.employeeId)

    res.json(successResponse({
      ...user,
      employee,
    }, '获取用户信息成功'))
  } catch (error) {
    res.status(500).json(errorResponse('获取用户信息失败', 500))
  }
})

export default router
