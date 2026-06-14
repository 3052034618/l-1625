import { Router, type Response } from 'express'
import type {
  ApiResponse,
  MonthlyReport,
  DepartmentReport,
  GiftUsageReport,
} from '../types/index.js'
import { employees, orders, gifts, budgets, departments } from '../data/mockData.js'
import { authMiddleware, requireRole, type AuthRequest } from '../middleware/auth.js'
import {
  successResponse,
  errorResponse,
  getMonthName,
} from '../utils/helpers.js'

const router = Router()

router.get(
  '/birthday/monthly',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<MonthlyReport[]>>): Promise<void> => {
    try {
      const year = parseInt(req.query.year as string) || new Date().getFullYear()

      const monthlyReports: MonthlyReport[] = []

      for (let month = 1; month <= 12; month++) {
        const monthEmployees = employees.filter((e) => {
          if (!e.isActive) return false
          const birthMonth = new Date(e.birthday).getMonth() + 1
          return birthMonth === month
        })

        monthlyReports.push({
          month,
          count: monthEmployees.length,
          employees: monthEmployees,
        })
      }

      res.json(successResponse(monthlyReports, '获取月度生日统计成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取月度生日统计失败', 500))
    }
  },
)

router.get(
  '/birthday/department',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
    try {
      const result = departments.map((dept) => {
        const deptEmployees = employees.filter(
          (e) => e.departmentId === dept.id && e.isActive,
        )

        const birthdayDistribution: Record<string, number> = {}
        for (let i = 1; i <= 12; i++) {
          birthdayDistribution[getMonthName(i)] = deptEmployees.filter((e) => {
            const birthMonth = new Date(e.birthday).getMonth() + 1
            return birthMonth === i
          }).length
        }

        return {
          departmentId: dept.id,
          departmentName: dept.name,
          totalEmployees: deptEmployees.length,
          birthdayDistribution,
        }
      })

      res.json(successResponse(result, '获取部门生日分布成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取部门生日分布失败', 500))
    }
  },
)

router.get(
  '/orders/summary',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
    try {
      const year = parseInt(req.query.year as string) || new Date().getFullYear()
      const departmentId = req.query.departmentId as string

      let yearOrders = orders.filter((o) => o.birthdayYear === year)

      if (departmentId) {
        yearOrders = yearOrders.filter((o) => o.departmentId === departmentId)
      }

      const totalOrders = yearOrders.length
      const totalAmount = yearOrders.reduce((sum, o) => sum + o.totalAmount, 0)
      const pendingCount = yearOrders.filter((o) => o.status === 'pending').length
      const approvedCount = yearOrders.filter((o) => o.status === 'approved').length
      const rejectedCount = yearOrders.filter((o) => o.status === 'rejected').length
      const deliveredCount = yearOrders.filter((o) => o.status === 'delivered').length

      const monthlyStats: Record<string, { count: number; amount: number }> = {}
      for (let i = 1; i <= 12; i++) {
        const monthKey = `${year}-${String(i).padStart(2, '0')}`
        const monthOrders = yearOrders.filter((o) => {
          const orderMonth = new Date(o.createdAt).getMonth() + 1
          return orderMonth === i
        })
        monthlyStats[monthKey] = {
          count: monthOrders.length,
          amount: monthOrders.reduce((sum, o) => sum + o.totalAmount, 0),
        }
      }

      const result = {
        year,
        totalOrders,
        totalAmount,
        pendingCount,
        approvedCount,
        rejectedCount,
        deliveredCount,
        monthlyStats,
      }

      res.json(successResponse(result, '获取订单汇总成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取订单汇总失败', 500))
    }
  },
)

router.get(
  '/orders/department',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<DepartmentReport[]>>): Promise<void> => {
    try {
      const year = parseInt(req.query.year as string) || new Date().getFullYear()

      const departmentReports: DepartmentReport[] = departments.map((dept) => {
        const deptBudget = budgets.find(
          (b) => b.departmentId === dept.id && b.year === year,
        )

        const deptOrders = orders.filter(
          (o) => o.departmentId === dept.id && o.birthdayYear === year,
        )

        const deptEmployees = employees.filter(
          (e) => e.departmentId === dept.id && e.isActive,
        )

        return {
          departmentId: dept.id,
          departmentName: dept.name,
          totalCount: deptEmployees.length,
          usedBudget: deptBudget?.usedAmount || 0,
          remainingBudget: deptBudget?.remainingAmount || 0,
          orderCount: deptOrders.length,
        }
      })

      res.json(successResponse(departmentReports, '获取部门统计成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取部门统计失败', 500))
    }
  },
)

router.get(
  '/gifts/usage',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<GiftUsageReport[]>>): Promise<void> => {
    try {
      const year = parseInt(req.query.year as string) || new Date().getFullYear()
      const category = req.query.category as string

      let yearOrders = orders.filter((o) => o.birthdayYear === year)

      const giftUsageMap = new Map<string, GiftUsageReport>()

      for (const order of yearOrders) {
        if (order.status === 'rejected' || order.status === 'cancelled') continue

        const gift = gifts.find((g) => g.id === order.giftId)
        if (!gift) continue

        if (category && gift.category !== category) continue

        if (!giftUsageMap.has(order.giftId)) {
          giftUsageMap.set(order.giftId, {
            giftId: order.giftId,
            giftName: order.giftName,
            category: gift.category,
            totalOrders: 0,
            totalQuantity: 0,
            totalAmount: 0,
          })
        }

        const usage = giftUsageMap.get(order.giftId)!
        usage.totalOrders++
        usage.totalQuantity += order.quantity
        usage.totalAmount += order.totalAmount
      }

      const result = Array.from(giftUsageMap.values()).sort(
        (a, b) => b.totalQuantity - a.totalQuantity,
      )

      res.json(successResponse(result, '获取礼品使用统计成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取礼品使用统计失败', 500))
    }
  },
)

router.get(
  '/budget/overview',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
    try {
      const year = parseInt(req.query.year as string) || new Date().getFullYear()

      const yearBudgets = budgets.filter((b) => b.year === year)

      const totalBudget = yearBudgets.reduce((sum, b) => sum + b.totalAmount, 0)
      const totalUsed = yearBudgets.reduce((sum, b) => sum + b.usedAmount, 0)
      const totalRemaining = yearBudgets.reduce((sum, b) => sum + b.remainingAmount, 0)
      const usageRate = totalBudget > 0 ? ((totalUsed / totalBudget) * 100).toFixed(1) : '0'

      const departmentBudgets = yearBudgets.map((b) => ({
        departmentId: b.departmentId,
        departmentName: b.departmentName,
        totalAmount: b.totalAmount,
        usedAmount: b.usedAmount,
        remainingAmount: b.remainingAmount,
        usageRate: b.totalAmount > 0
          ? ((b.usedAmount / b.totalAmount) * 100).toFixed(1)
          : '0',
        perPersonAmount: b.perPersonAmount,
      }))

      const warnings = departmentBudgets
        .filter((b) => parseFloat(b.usageRate) >= 80)
        .map((b) => ({
          ...b,
          level: parseFloat(b.usageRate) >= 90 ? 'danger' : 'warning',
        }))

      const result = {
        year,
        totalBudget,
        totalUsed,
        totalRemaining,
        usageRate,
        departmentBudgets,
        warnings,
      }

      res.json(successResponse(result, '获取预算概览成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取预算概览失败', 500))
    }
  },
)

router.get(
  '/dashboard',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
    try {
      const year = new Date().getFullYear()

      const activeEmployees = employees.filter((e) => e.isActive).length
      const totalDepartments = departments.length
      const totalGifts = gifts.filter((g) => g.isActive).length

      const yearOrders = orders.filter((o) => o.birthdayYear === year)
      const totalOrders = yearOrders.length
      const pendingOrders = yearOrders.filter((o) => o.status === 'pending').length
      const totalOrderAmount = yearOrders
        .filter((o) => o.status !== 'rejected' && o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.totalAmount, 0)

      const { getBirthdayReminders } = await import('../utils/helpers.js')
      const upcomingBirthdays = getBirthdayReminders(employees, 7)

      const currentMonth = new Date().getMonth() + 1
      const thisMonthBirthdays = employees.filter((e) => {
        if (!e.isActive) return false
        const birthMonth = new Date(e.birthday).getMonth() + 1
        return birthMonth === currentMonth
      })

      const yearBudgets = budgets.filter((b) => b.year === year)
      const totalBudget = yearBudgets.reduce((sum, b) => sum + b.totalAmount, 0)
      const totalUsed = yearBudgets.reduce((sum, b) => sum + b.usedAmount, 0)

      const result = {
        stats: {
          activeEmployees,
          totalDepartments,
          totalGifts,
          totalOrders,
          pendingOrders,
          totalOrderAmount,
          totalBudget,
          totalUsed,
          budgetUsageRate: totalBudget > 0
            ? ((totalUsed / totalBudget) * 100).toFixed(1)
            : '0',
        },
        upcomingBirthdays,
        thisMonthBirthdays: thisMonthBirthdays.slice(0, 5),
        recentOrders: yearOrders
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5),
      }

      res.json(successResponse(result, '获取仪表盘数据成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取仪表盘数据失败', 500))
    }
  },
)

router.get(
  '/export/orders',
  authMiddleware,
  requireRole('admin', 'manager'),
  async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
    try {
      const year = parseInt(req.query.year as string) || new Date().getFullYear()
      const format = req.query.format as string || 'excel'

      const yearOrders = orders.filter((o) => o.birthdayYear === year)

      const exportData = yearOrders.map((o) => ({
        订单编号: o.orderNo,
        员工姓名: o.employeeName,
        部门: o.departmentName,
        礼品名称: o.giftName,
        单价: o.giftPrice,
        数量: o.quantity,
        总金额: o.totalAmount,
        状态: o.status === 'pending' ? '待审批' :
              o.status === 'approved' ? '已通过' :
              o.status === 'rejected' ? '已拒绝' :
              o.status === 'delivered' ? '已送达' : '已取消',
        申请时间: o.createdAt,
        审批时间: o.approvedAt || '-',
        备注: o.remark || '-',
      }))

      res.json(successResponse({
        format,
        year,
        totalCount: exportData.length,
        data: exportData,
      }, '导出订单数据成功'))
    } catch (error) {
      res.status(500).json(errorResponse('导出订单数据失败', 500))
    }
  },
)

export default router
