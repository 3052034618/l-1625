import { Router, type Response } from 'express'
import type {
  ApiResponse,
  Order,
  CreateOrderRequest,
  UpdateOrderStatusRequest,
  PaginatedResponse,
  Gift,
} from '../types/index.js'
import { orders, gifts, employees, budgets } from '../data/mockData.js'
import { authMiddleware, requireRole, type AuthRequest } from '../middleware/auth.js'
import {
  generateId,
  generateOrderNo,
  paginate,
  successResponse,
  errorResponse,
  findAlternativeGifts,
} from '../utils/helpers.js'
import {
  sendOrderApprovalNotification,
  sendOrderStatusNotification,
} from '../services/notificationService.js'

const router = Router()

router.get(
  '/',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<PaginatedResponse<Order>>>): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1
      const pageSize = parseInt(req.query.pageSize as string) || 10
      const status = req.query.status as string
      const departmentId = req.query.departmentId as string
      const employeeId = req.query.employeeId as string
      const year = req.query.year as string
      const keyword = req.query.keyword as string
      const orderNo = req.query.orderNo as string
      const employeeName = req.query.employeeName as string
      const startDate = req.query.startDate as string
      const endDate = req.query.endDate as string

      let filtered = [...orders]

      if (status) {
        filtered = filtered.filter((o) => o.status === status)
      }

      if (departmentId) {
        filtered = filtered.filter((o) => o.departmentId === departmentId)
      }

      if (employeeId) {
        filtered = filtered.filter((o) => o.employeeId === employeeId)
      }

      if (year) {
        filtered = filtered.filter((o) => o.birthdayYear === parseInt(year))
      }

      if (keyword) {
        const lowerKeyword = keyword.toLowerCase()
        filtered = filtered.filter(
          (o) =>
            o.orderNo.toLowerCase().includes(lowerKeyword) ||
            o.employeeName.toLowerCase().includes(lowerKeyword) ||
            o.giftName.toLowerCase().includes(lowerKeyword),
        )
      }

      if (orderNo) {
        filtered = filtered.filter((o) => o.orderNo.toLowerCase().includes(orderNo.toLowerCase()))
      }

      if (employeeName) {
        filtered = filtered.filter((o) =>
          o.employeeName.toLowerCase().includes(employeeName.toLowerCase()),
        )
      }

      if (startDate) {
        filtered = filtered.filter((o) => new Date(o.createdAt) >= new Date(startDate))
      }

      if (endDate) {
        const end = new Date(endDate)
        end.setHours(23, 59, 59, 999)
        filtered = filtered.filter((o) => new Date(o.createdAt) <= end)
      }

      if (req.user?.role === 'employee') {
        filtered = filtered.filter((o) => o.employeeId === req.user!.employeeId)
      }

      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

      const result = paginate(filtered, page, pageSize)

      res.json(successResponse(result, '获取订单列表成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取订单列表失败', 500))
    }
  },
)

router.get(
  '/my',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<PaginatedResponse<Order>>>): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1
      const pageSize = parseInt(req.query.pageSize as string) || 10
      const employeeId = req.user?.employeeId

      if (!employeeId) {
        res.status(401).json(errorResponse('用户未认证', 401))
        return
      }

      const myOrders = orders
        .filter((o) => o.employeeId === employeeId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

      const result = paginate(myOrders, page, pageSize)

      res.json(successResponse(result, '获取我的订单成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取我的订单失败', 500))
    }
  },
)

router.get(
  '/:id',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<Order | null>>): Promise<void> => {
    try {
      const { id } = req.params
      const order = orders.find((o) => o.id === id)

      if (!order) {
        res.status(404).json(errorResponse('订单不存在', 404))
        return
      }

      if (req.user?.role === 'employee' && order.employeeId !== req.user.employeeId) {
        res.status(403).json(errorResponse('无权查看此订单', 403))
        return
      }

      res.json(successResponse(order, '获取订单详情成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取订单详情失败', 500))
    }
  },
)

router.post(
  '/',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<any>>): Promise<void> => {
    try {
      const data: CreateOrderRequest = req.body

      if (!data.employeeId || !data.giftId || !data.quantity) {
        res.status(400).json(errorResponse('请填写完整的订单信息', 400))
        return
      }

      const employee = employees.find((e) => e.id === data.employeeId)
      if (!employee) {
        res.status(400).json(errorResponse('员工不存在', 400))
        return
      }

      const gift = gifts.find((g) => g.id === data.giftId)
      if (!gift) {
        res.status(400).json(errorResponse('礼品不存在', 400))
        return
      }

      if (!gift.isActive) {
        res.status(400).json(errorResponse('该礼品已下架', 400))
        return
      }

      if (data.quantity <= 0) {
        res.status(400).json(errorResponse('数量必须大于0', 400))
        return
      }

      if (gift.stock < data.quantity) {
        const alternatives = findAlternativeGifts(gifts, gift.id, gift.category, gift.price, 50)
        res.status(400).json({
          code: 400,
          message: '库存不足',
          data: { alternatives },
        })
        return
      }

      const totalAmount = gift.price * data.quantity

      const budget = budgets.find((b) => b.departmentId === employee.departmentId && b.year === new Date().getFullYear())
      const isOverBudget = budget && totalAmount > budget.remainingAmount

      const existingOrder = orders.find(
        (o) =>
          o.employeeId === data.employeeId &&
          o.birthdayYear === new Date().getFullYear() &&
          o.status !== 'rejected' &&
          o.status !== 'cancelled',
      )

      if (existingOrder) {
        res.status(400).json(errorResponse('本年度已申请过生日礼物', 400))
        return
      }

      const now = new Date().toISOString()
      const orderStatus: Order['status'] = isOverBudget ? 'pending_approval' : 'approved'
      const newOrder: Order = {
        id: generateId('order'),
        orderNo: generateOrderNo(),
        employeeId: data.employeeId,
        employeeName: employee.name,
        departmentId: employee.departmentId,
        departmentName: employee.departmentName,
        giftId: data.giftId,
        giftName: gift.name,
        giftImage: gift.imageUrl,
        giftPrice: gift.price,
        quantity: data.quantity,
        totalAmount,
        status: orderStatus,
        birthdayYear: new Date().getFullYear(),
        applicantId: req.user?.employeeId || data.employeeId,
        deliveryAddress: data.deliveryAddress,
        contactPhone: data.contactPhone,
        remark: data.remark,
        createdAt: now,
        updatedAt: now,
      }

      orders.push(newOrder)

      if (!isOverBudget) {
        gift.stock -= data.quantity
        if (budget) {
          budget.usedAmount += totalAmount
          budget.remainingAmount -= totalAmount
        }
        res.status(201).json(successResponse(newOrder, '创建订单成功，已自动审批通过'))
      } else {
        await sendOrderApprovalNotification(newOrder, 'emp_018')
        res.status(201).json(successResponse(newOrder, '订单已提交，超出预算需主管审批'))
      }
    } catch (error) {
      res.status(500).json(errorResponse('创建订单失败', 500))
    }
  },
)

router.put(
  '/:id/status',
  authMiddleware,
  requireRole('admin', 'manager'),
  async (req: AuthRequest, res: Response<ApiResponse<Order | null>>): Promise<void> => {
    try {
      const { id } = req.params
      const data: UpdateOrderStatusRequest = req.body

      const order = orders.find((o) => o.id === id)
      if (!order) {
        res.status(404).json(errorResponse('订单不存在', 404))
        return
      }

      if (!['pending', 'pending_approval', 'approved', 'rejected', 'delivered', 'cancelled'].includes(data.status)) {
        res.status(400).json(errorResponse('订单状态无效', 400))
        return
      }

      if (!['pending', 'pending_approval'].includes(order.status) && ['approved', 'rejected'].includes(data.status)) {
        res.status(400).json(errorResponse('订单已处理，无法重复审批', 400))
        return
      }

      if (data.status === 'rejected' && !data.rejectedReason) {
        res.status(400).json(errorResponse('拒绝订单需填写拒绝原因', 400))
        return
      }

      const gift = gifts.find((g) => g.id === order.giftId)
      const budget = budgets.find(
        (b) => b.departmentId === order.departmentId && b.year === order.birthdayYear,
      )

      if (data.status === 'approved') {
        if (gift && gift.stock < order.quantity) {
          res.status(400).json(errorResponse('礼品库存不足，无法审批通过', 400))
          return
        }
        if (gift) {
          gift.stock -= order.quantity
        }
        if (budget) {
          budget.usedAmount += order.totalAmount
          budget.remainingAmount -= order.totalAmount
        }
      } else if (data.status === 'rejected') {
        if (order.status === 'approved') {
          if (gift) {
            gift.stock += order.quantity
          }
          if (budget) {
            budget.usedAmount -= order.totalAmount
            budget.remainingAmount += order.totalAmount
          }
        }
      }

      order.status = data.status
      order.approverId = req.user?.employeeId
      order.approvedAt = new Date().toISOString()
      order.rejectedReason = data.rejectedReason
      order.updatedAt = new Date().toISOString()

      await sendOrderStatusNotification(order, data.status, data.rejectedReason)

      res.json(successResponse(order, '更新订单状态成功'))
    } catch (error) {
      res.status(500).json(errorResponse('更新订单状态失败', 500))
    }
  },
)

router.put(
  '/:id/cancel',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<Order | null>>): Promise<void> => {
    try {
      const { id } = req.params

      const order = orders.find((o) => o.id === id)
      if (!order) {
        res.status(404).json(errorResponse('订单不存在', 404))
        return
      }

      if (req.user?.role === 'employee' && order.employeeId !== req.user.employeeId) {
        res.status(403).json(errorResponse('无权取消此订单', 403))
        return
      }

      if (order.status !== 'pending') {
        res.status(400).json(errorResponse('只有待审批的订单可以取消', 400))
        return
      }

      const gift = gifts.find((g) => g.id === order.giftId)
      if (gift) {
        gift.stock += order.quantity
      }

      order.status = 'cancelled'
      order.updatedAt = new Date().toISOString()

      res.json(successResponse(order, '取消订单成功'))
    } catch (error) {
      res.status(500).json(errorResponse('取消订单失败', 500))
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

      const index = orders.findIndex((o) => o.id === id)
      if (index === -1) {
        res.status(404).json(errorResponse('订单不存在', 404))
        return
      }

      const order = orders[index]
      if (order.status === 'pending') {
        const gift = gifts.find((g) => g.id === order.giftId)
        if (gift) {
          gift.stock += order.quantity
        }
      }

      orders.splice(index, 1)

      res.json(successResponse(null, '删除订单成功'))
    } catch (error) {
      res.status(500).json(errorResponse('删除订单失败', 500))
    }
  },
)

export interface OrderCheckResult {
  canCreate: boolean
  reason?: string
  needApproval: boolean
  stockSufficient: boolean
  budgetSufficient: boolean
  budgetExceeded?: boolean
  totalAmount?: number
  remainingBudget?: number
}

router.post(
  '/check',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<OrderCheckResult>>): Promise<void> => {
    try {
      const data: CreateOrderRequest = req.body

      if (!data.employeeId || !data.giftId || !data.quantity) {
        res.status(400).json(errorResponse('请填写完整的订单信息', 400))
        return
      }

      const employee = employees.find((e) => e.id === data.employeeId)
      if (!employee) {
        res.json(successResponse({
          canCreate: false,
          reason: '员工不存在',
          needApproval: false,
          stockSufficient: false,
          budgetSufficient: false,
        }, '检查完成'))
        return
      }

      const gift = gifts.find((g) => g.id === data.giftId)
      if (!gift) {
        res.json(successResponse({
          canCreate: false,
          reason: '礼品不存在',
          needApproval: false,
          stockSufficient: false,
          budgetSufficient: false,
        }, '检查完成'))
        return
      }

      if (!gift.isActive) {
        res.json(successResponse({
          canCreate: false,
          reason: '该礼品已下架',
          needApproval: false,
          stockSufficient: false,
          budgetSufficient: false,
        }, '检查完成'))
        return
      }

      if (data.quantity <= 0) {
        res.json(successResponse({
          canCreate: false,
          reason: '数量必须大于0',
          needApproval: false,
          stockSufficient: gift.stock > 0,
          budgetSufficient: false,
        }, '检查完成'))
        return
      }

      const stockSufficient = gift.stock >= data.quantity
      const totalAmount = gift.price * data.quantity

      const budget = budgets.find((b) => b.departmentId === employee.departmentId && b.year === new Date().getFullYear())
      const budgetSufficient = budget ? totalAmount <= budget.remainingAmount : true
      const budgetExceeded = budget ? totalAmount > budget.perPersonAmount : false
      const needApproval = budgetExceeded || !budgetSufficient

      const existingOrder = orders.find(
        (o) =>
          o.employeeId === data.employeeId &&
          o.birthdayYear === new Date().getFullYear() &&
          o.status !== 'rejected' &&
          o.status !== 'cancelled',
      )

      if (existingOrder) {
        res.json(successResponse({
          canCreate: false,
          reason: '本年度已申请过生日礼物',
          needApproval: false,
          stockSufficient,
          budgetSufficient,
          totalAmount,
          remainingBudget: budget?.remainingAmount,
        }, '检查完成'))
        return
      }

      const canCreate = stockSufficient

      res.json(successResponse({
        canCreate,
        needApproval,
        stockSufficient,
        budgetSufficient,
        budgetExceeded,
        totalAmount,
        remainingBudget: budget?.remainingAmount,
      }, '检查完成'))
    } catch (error) {
      res.status(500).json(errorResponse('订单检查失败', 500))
    }
  },
)

export default router
