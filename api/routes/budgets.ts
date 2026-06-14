import { Router, type Response } from 'express'
import type {
  ApiResponse,
  Budget,
  CreateBudgetRequest,
  UpdateBudgetRequest,
} from '../types/index.js'
import { budgets, departments } from '../data/mockData.js'
import { authMiddleware, requireRole, type AuthRequest } from '../middleware/auth.js'
import {
  generateId,
  successResponse,
  errorResponse,
} from '../utils/helpers.js'

const router = Router()

router.get(
  '/',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<Budget[]>>): Promise<void> => {
    try {
      const year = req.query.year as string
      const departmentId = req.query.departmentId as string

      let filtered = [...budgets]

      if (year) {
        filtered = filtered.filter((b) => b.year === parseInt(year))
      }

      if (departmentId) {
        filtered = filtered.filter((b) => b.departmentId === departmentId)
      }

      res.json(successResponse(filtered, '获取预算列表成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取预算列表失败', 500))
    }
  },
)

router.get(
  '/my',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<Budget | null>>): Promise<void> => {
    try {
      const employeeId = req.user?.employeeId
      if (!employeeId) {
        res.status(401).json(errorResponse('用户未认证', 401))
        return
      }

      const { employees } = await import('../data/mockData.js')
      const employee = employees.find((e) => e.id === employeeId)

      if (!employee) {
        res.status(404).json(errorResponse('员工不存在', 404))
        return
      }

      const year = new Date().getFullYear()
      const budget = budgets.find(
        (b) => b.departmentId === employee.departmentId && b.year === year,
      )

      res.json(successResponse(budget || null, '获取部门预算成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取部门预算失败', 500))
    }
  },
)

router.get(
  '/:id',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<Budget | null>>): Promise<void> => {
    try {
      const { id } = req.params
      const budget = budgets.find((b) => b.id === id)

      if (!budget) {
        res.status(404).json(errorResponse('预算不存在', 404))
        return
      }

      res.json(successResponse(budget, '获取预算详情成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取预算详情失败', 500))
    }
  },
)

router.get(
  '/department/:departmentId/year/:year',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<Budget | null>>): Promise<void> => {
    try {
      const { departmentId, year } = req.params

      const budget = budgets.find(
        (b) => b.departmentId === departmentId && b.year === parseInt(year),
      )

      if (!budget) {
        res.status(404).json(errorResponse('该部门该年度预算不存在', 404))
        return
      }

      res.json(successResponse(budget, '获取部门年度预算成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取部门年度预算失败', 500))
    }
  },
)

router.post(
  '/',
  authMiddleware,
  requireRole('admin'),
  async (req: AuthRequest, res: Response<ApiResponse<Budget | null>>): Promise<void> => {
    try {
      const data: CreateBudgetRequest = req.body

      if (!data.departmentId || !data.year || !data.totalAmount || !data.perPersonAmount) {
        res.status(400).json(errorResponse('请填写完整的预算信息', 400))
        return
      }

      const department = departments.find((d) => d.id === data.departmentId)
      if (!department) {
        res.status(400).json(errorResponse('部门不存在', 400))
        return
      }

      const existingBudget = budgets.find(
        (b) => b.departmentId === data.departmentId && b.year === data.year,
      )

      if (existingBudget) {
        res.status(400).json(errorResponse('该部门该年度预算已存在', 400))
        return
      }

      if (data.totalAmount <= 0) {
        res.status(400).json(errorResponse('预算总额必须大于0', 400))
        return
      }

      if (data.perPersonAmount <= 0) {
        res.status(400).json(errorResponse('人均预算必须大于0', 400))
        return
      }

      const now = new Date().toISOString()
      const newBudget: Budget = {
        id: generateId('budget'),
        departmentId: data.departmentId,
        departmentName: department.name,
        year: data.year,
        totalAmount: data.totalAmount,
        usedAmount: 0,
        remainingAmount: data.totalAmount,
        perPersonAmount: data.perPersonAmount,
        createdAt: now,
        updatedAt: now,
      }

      budgets.push(newBudget)

      res.status(201).json(successResponse(newBudget, '创建预算成功'))
    } catch (error) {
      res.status(500).json(errorResponse('创建预算失败', 500))
    }
  },
)

router.put(
  '/:id',
  authMiddleware,
  requireRole('admin'),
  async (req: AuthRequest, res: Response<ApiResponse<Budget | null>>): Promise<void> => {
    try {
      const { id } = req.params
      const data: UpdateBudgetRequest = req.body

      const index = budgets.findIndex((b) => b.id === id)
      if (index === -1) {
        res.status(404).json(errorResponse('预算不存在', 404))
        return
      }

      if (data.totalAmount !== undefined) {
        if (data.totalAmount <= 0) {
          res.status(400).json(errorResponse('预算总额必须大于0', 400))
          return
        }

        if (data.totalAmount < budgets[index].usedAmount) {
          res.status(400).json(errorResponse('预算总额不能小于已使用金额', 400))
          return
        }

        budgets[index].totalAmount = data.totalAmount
        budgets[index].remainingAmount = data.totalAmount - budgets[index].usedAmount
      }

      if (data.perPersonAmount !== undefined) {
        if (data.perPersonAmount <= 0) {
          res.status(400).json(errorResponse('人均预算必须大于0', 400))
          return
        }
        budgets[index].perPersonAmount = data.perPersonAmount
      }

      budgets[index].updatedAt = new Date().toISOString()

      res.json(successResponse(budgets[index], '更新预算成功'))
    } catch (error) {
      res.status(500).json(errorResponse('更新预算失败', 500))
    }
  },
)

router.delete(
  '/:id',
  authMiddleware,
  requireRole('admin'),
  async (req: AuthRequest, res: Response<ApiResponse<null>>): Promise<void> => {
    try {
      const { id } = req.params

      const index = budgets.findIndex((b) => b.id === id)
      if (index === -1) {
        res.status(404).json(errorResponse('预算不存在', 404))
        return
      }

      if (budgets[index].usedAmount > 0) {
        res.status(400).json(errorResponse('该预算已有使用记录，无法删除', 400))
        return
      }

      budgets.splice(index, 1)

      res.json(successResponse(null, '删除预算成功'))
    } catch (error) {
      res.status(500).json(errorResponse('删除预算失败', 500))
    }
  },
)

export default router
