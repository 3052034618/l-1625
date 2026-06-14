/**
 * This is a API server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.js'
import employeesRoutes from './routes/employees.js'
import giftsRoutes from './routes/gifts.js'
import ordersRoutes from './routes/orders.js'
import budgetsRoutes from './routes/budgets.js'
import reportsRoutes from './routes/reports.js'
import adminRoutes from './routes/admin.js'
import { startCronJobs } from './services/cronService.js'

// for esm mode
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// load env
dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

/**
 * API Routes
 */
app.use('/api/auth', authRoutes)
app.use('/api/employees', employeesRoutes)
app.use('/api/gifts', giftsRoutes)
app.use('/api/orders', ordersRoutes)
app.use('/api/budgets', budgetsRoutes)
app.use('/api/reports', reportsRoutes)
app.use('/api/admin', adminRoutes)

/**
 * health
 */
app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      code: 200,
      message: 'ok',
      data: { status: 'running' },
    })
  },
)

/**
 * error handler middleware
 */
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('[Server Error]', error)
  res.status(500).json({
    code: 500,
    message: '服务器内部错误',
    data: null,
  })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    code: 404,
    message: 'API不存在',
    data: null,
  })
})

startCronJobs()

export default app
