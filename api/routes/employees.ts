import { Router, type Response } from 'express'
import type {
  ApiResponse,
  Employee,
  CreateEmployeeRequest,
  UpdateEmployeeRequest,
  PaginatedResponse,
} from '../types/index.js'
import { employees, departments } from '../data/mockData.js'
import { authMiddleware, requireRole, type AuthRequest } from '../middleware/auth.js'
import {
  generateId,
  generateEmployeeNo,
  paginate,
  successResponse,
  errorResponse,
  validateEmail,
  validatePhone,
  validateDate,
  getBirthdayReminders,
  getDaysUntilBirthday,
  getAge,
} from '../utils/helpers.js'
import { orders } from '../data/mockData.js'

const router = Router()

router.get(
  '/',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<PaginatedResponse<Employee>>>): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1
      const pageSize = parseInt(req.query.pageSize as string) || 10
      const departmentId = req.query.departmentId as string
      const keyword = req.query.keyword as string
      const isActive = req.query.isActive

      let filtered = [...employees]

      if (departmentId) {
        filtered = filtered.filter((e) => e.departmentId === departmentId)
      }

      if (keyword) {
        const lowerKeyword = keyword.toLowerCase()
        filtered = filtered.filter(
          (e) =>
            e.name.toLowerCase().includes(lowerKeyword) ||
            e.employeeNo.toLowerCase().includes(lowerKeyword) ||
            e.position.toLowerCase().includes(lowerKeyword),
        )
      }

      if (isActive !== undefined) {
        filtered = filtered.filter((e) => e.isActive === (isActive === 'true'))
      }

      const result = paginate(filtered, page, pageSize)

      res.json(successResponse(result, '获取员工列表成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取员工列表失败', 500))
    }
  },
)

router.get(
  '/:id',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<Employee | null>>): Promise<void> => {
    try {
      const { id } = req.params
      const employee = employees.find((e) => e.id === id)

      if (!employee) {
        res.status(404).json(errorResponse('员工不存在', 404))
        return
      }

      res.json(successResponse(employee, '获取员工信息成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取员工信息失败', 500))
    }
  },
)

router.get(
  '/me/profile',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<Employee | null>>): Promise<void> => {
    try {
      const employeeId = req.user?.employeeId
      if (!employeeId) {
        res.status(401).json(errorResponse('用户未认证', 401))
        return
      }

      const employee = employees.find((e) => e.id === employeeId)

      if (!employee) {
        res.status(404).json(errorResponse('员工不存在', 404))
        return
      }

      res.json(successResponse(employee, '获取个人信息成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取个人信息失败', 500))
    }
  },
)

router.get(
  '/birthday/upcoming',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
    try {
      const days = parseInt(req.query.days as string) || 30
      const reminders = getBirthdayReminders(employees, days)

      res.json(successResponse(reminders, `获取未来${days}天过生日员工成功`))
    } catch (error) {
      res.status(500).json(errorResponse('获取生日提醒失败', 500))
    }
  },
)

router.get(
  '/birthday/month/:month',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<Employee[]>>): Promise<void> => {
    try {
      const month = parseInt(req.params.month)

      if (month < 1 || month > 12) {
        res.status(400).json(errorResponse('月份参数无效', 400))
        return
      }

      const monthEmployees = employees.filter((e) => {
        const birthMonth = new Date(e.birthday).getMonth() + 1
        return birthMonth === month && e.isActive
      })

      res.json(successResponse(monthEmployees, `获取${month}月过生日员工成功`))
    } catch (error) {
      res.status(500).json(errorResponse('获取当月生日员工失败', 500))
    }
  },
)

router.get(
  '/departments/list',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
    try {
      res.json(successResponse(departments, '获取部门列表成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取部门列表失败', 500))
    }
  },
)

router.get(
  '/birthdays/month',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
    try {
      const month = parseInt(req.query.month as string) || (new Date().getMonth() + 1)

      if (month < 1 || month > 12) {
        res.status(400).json(errorResponse('月份参数无效', 400))
        return
      }

      const currentYear = new Date().getFullYear()
      const birthdayRecords = employees
        .filter((e) => {
          if (!e.isActive) return false
          const birthMonth = new Date(e.birthday).getMonth() + 1
          return birthMonth === month
        })
        .map((e) => {
          const daysUntilBirthday = getDaysUntilBirthday(e.birthday)
          const birthDate = new Date(e.birthday)
          const birthDateThisYear = new Date(currentYear, birthDate.getMonth(), birthDate.getDate())
            .toISOString()
            .split('T')[0]

          const existingOrder = orders.find(
            (o) =>
              o.employeeId === e.id &&
              o.birthdayYear === currentYear &&
              o.status !== 'rejected' &&
              o.status !== 'cancelled',
          )

          return {
            id: `bd_${e.id}`,
            employeeId: e.id,
            employeeName: e.name,
            department: e.departmentName,
            birthday: e.birthday,
            age: getAge(e.birthday) + (daysUntilBirthday === 0 ? 1 : 0),
            birthDateThisYear,
            daysUntilBirthday,
            hasOrderedGift: !!existingOrder,
            orderId: existingOrder?.id,
          }
        })
        .sort((a, b) => a.daysUntilBirthday - b.daysUntilBirthday)

      res.json(successResponse(birthdayRecords, `获取${month}月生日记录成功`))
    } catch (error) {
      res.status(500).json(errorResponse('获取生日记录失败', 500))
    }
  },
)

router.post(
  '/',
  authMiddleware,
  requireRole('admin', 'manager'),
  async (req: AuthRequest, res: Response<ApiResponse<Employee | null>>): Promise<void> => {
    try {
      const data: CreateEmployeeRequest = req.body

      if (!data.name || !data.employeeNo || !data.departmentId || !data.position || !data.email || !data.phone || !data.birthday || !data.hireDate || !data.gender) {
        res.status(400).json(errorResponse('请填写完整的员工信息', 400))
        return
      }

      if (!validateEmail(data.email)) {
        res.status(400).json(errorResponse('邮箱格式不正确', 400))
        return
      }

      if (!validatePhone(data.phone)) {
        res.status(400).json(errorResponse('手机号格式不正确', 400))
        return
      }

      if (!validateDate(data.birthday) || !validateDate(data.hireDate)) {
        res.status(400).json(errorResponse('日期格式不正确', 400))
        return
      }

      const existingEmployeeNo = employees.find((e) => e.employeeNo === data.employeeNo)
      if (existingEmployeeNo) {
        res.status(400).json(errorResponse('员工编号已存在', 400))
        return
      }

      const existingEmail = employees.find((e) => e.email === data.email)
      if (existingEmail) {
        res.status(400).json(errorResponse('邮箱已被使用', 400))
        return
      }

      const department = departments.find((d) => d.id === data.departmentId)
      if (!department) {
        res.status(400).json(errorResponse('部门不存在', 400))
        return
      }

      const now = new Date().toISOString()
      const newEmployee: Employee = {
        id: generateId('emp'),
        name: data.name,
        employeeNo: data.employeeNo || generateEmployeeNo(),
        departmentId: data.departmentId,
        departmentName: department.name,
        position: data.position,
        email: data.email,
        phone: data.phone,
        birthday: data.birthday,
        hireDate: data.hireDate,
        gender: data.gender,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      }

      employees.push(newEmployee)
      department.employeeCount++

      res.status(201).json(successResponse(newEmployee, '创建员工成功'))
    } catch (error) {
      res.status(500).json(errorResponse('创建员工失败', 500))
    }
  },
)

router.put(
  '/:id',
  authMiddleware,
  requireRole('admin', 'manager'),
  async (req: AuthRequest, res: Response<ApiResponse<Employee | null>>): Promise<void> => {
    try {
      const { id } = req.params
      const data: UpdateEmployeeRequest = req.body

      const index = employees.findIndex((e) => e.id === id)
      if (index === -1) {
        res.status(404).json(errorResponse('员工不存在', 404))
        return
      }

      if (data.email && !validateEmail(data.email)) {
        res.status(400).json(errorResponse('邮箱格式不正确', 400))
        return
      }

      if (data.phone && !validatePhone(data.phone)) {
        res.status(400).json(errorResponse('手机号格式不正确', 400))
        return
      }

      if (data.birthday && !validateDate(data.birthday)) {
        res.status(400).json(errorResponse('生日日期格式不正确', 400))
        return
      }

      if (data.hireDate && !validateDate(data.hireDate)) {
        res.status(400).json(errorResponse('入职日期格式不正确', 400))
        return
      }

      if (data.departmentId) {
        const department = departments.find((d) => d.id === data.departmentId)
        if (!department) {
          res.status(400).json(errorResponse('部门不存在', 400))
          return
        }

        const oldDepartment = departments.find((d) => d.id === employees[index].departmentId)
        if (oldDepartment) {
          oldDepartment.employeeCount--
        }
        department.employeeCount++

        employees[index].departmentId = data.departmentId
        employees[index].departmentName = department.name
      }

      if (data.name !== undefined) employees[index].name = data.name
      if (data.position !== undefined) employees[index].position = data.position
      if (data.email !== undefined) employees[index].email = data.email
      if (data.phone !== undefined) employees[index].phone = data.phone
      if (data.birthday !== undefined) employees[index].birthday = data.birthday
      if (data.hireDate !== undefined) employees[index].hireDate = data.hireDate
      if (data.gender !== undefined) employees[index].gender = data.gender
      if (data.isActive !== undefined) employees[index].isActive = data.isActive

      employees[index].updatedAt = new Date().toISOString()

      res.json(successResponse(employees[index], '更新员工信息成功'))
    } catch (error) {
      res.status(500).json(errorResponse('更新员工信息失败', 500))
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

      const index = employees.findIndex((e) => e.id === id)
      if (index === -1) {
        res.status(404).json(errorResponse('员工不存在', 404))
        return
      }

      const department = departments.find((d) => d.id === employees[index].departmentId)
      if (department) {
        department.employeeCount--
      }

      employees.splice(index, 1)

      res.json(successResponse(null, '删除员工成功'))
    } catch (error) {
      res.status(500).json(errorResponse('删除员工失败', 500))
    }
  },
)

export default router
