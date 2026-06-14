import cron from 'node-cron'
import { employees, budgets } from '../data/mockData.js'
import {
  getBirthdayReminders,
  getDaysUntilBirthday,
} from '../utils/helpers.js'
import {
  sendBirthdayWish,
  sendBirthdayReminderToHR,
  sendBudgetWarning,
} from './notificationService.js'

let isRunning = false
const scheduledTasks: cron.ScheduledTask[] = []

export function startCronJobs(): void {
  if (isRunning) {
    console.log('[Cron] Cron jobs are already running')
    return
  }

  console.log('[Cron] Starting cron jobs...')

  const dailyBirthdayCheck = cron.schedule(
    '0 0 8 * * *',
    () => {
      console.log('[Cron] Running daily birthday check...')
      handleDailyBirthdayCheck()
    },
    {
      scheduled: true,
      timezone: 'Asia/Shanghai',
    },
  )

  const weeklyBudgetCheck = cron.schedule(
    '0 0 9 * * 1',
    () => {
      console.log('[Cron] Running weekly budget check...')
      handleWeeklyBudgetCheck()
    },
    {
      scheduled: true,
      timezone: 'Asia/Shanghai',
    },
  )

  const hourlyUpcomingBirthdayCheck = cron.schedule(
    '0 0 * * * *',
    () => {
      console.log('[Cron] Running upcoming birthday check...')
      handleUpcomingBirthdayCheck()
    },
    {
      scheduled: true,
      timezone: 'Asia/Shanghai',
    },
  )

  scheduledTasks.push(
    dailyBirthdayCheck,
    weeklyBudgetCheck,
    hourlyUpcomingBirthdayCheck,
  )

  isRunning = true
  console.log('[Cron] Cron jobs started successfully')
}

export function stopCronJobs(): void {
  if (!isRunning) {
    console.log('[Cron] Cron jobs are not running')
    return
  }

  console.log('[Cron] Stopping cron jobs...')

  scheduledTasks.forEach((task) => {
    task.stop()
  })

  scheduledTasks.length = 0
  isRunning = false
  console.log('[Cron] Cron jobs stopped successfully')
}

async function handleDailyBirthdayCheck(): Promise<void> {
  try {
    const todayBirthdays = employees.filter((e) => {
      if (!e.isActive) return false
      return getDaysUntilBirthday(e.birthday) === 0
    })

    console.log(
      `[Cron] Found ${todayBirthdays.length} employees with birthday today`,
    )

    for (const employee of todayBirthdays) {
      try {
        await sendBirthdayWish(employee)
        console.log(`[Cron] Sent birthday wish to ${employee.name}`)
      } catch (error) {
        console.error(
          `[Cron] Failed to send birthday wish to ${employee.name}:`,
          error,
        )
      }
    }
  } catch (error) {
    console.error('[Cron] Error in daily birthday check:', error)
  }
}

async function handleWeeklyBudgetCheck(): Promise<void> {
  try {
    const adminId = 'emp_018'
    const adminName = '范琳'

    for (const budget of budgets) {
      const usedPercentage = budget.totalAmount > 0
        ? (budget.usedAmount / budget.totalAmount) * 100
        : 0

      if (usedPercentage >= 80) {
        try {
          await sendBudgetWarning(
            budget.departmentName,
            usedPercentage,
            adminId,
            adminName,
          )
          console.log(
            `[Cron] Sent budget warning for ${budget.departmentName} (${usedPercentage.toFixed(1)}%)`,
          )
        } catch (error) {
          console.error(
            `[Cron] Failed to send budget warning for ${budget.departmentName}:`,
            error,
          )
        }
      }
    }
  } catch (error) {
    console.error('[Cron] Error in weekly budget check:', error)
  }
}

async function handleUpcomingBirthdayCheck(): Promise<void> {
  try {
    const upcomingReminders = getBirthdayReminders(employees, 7)

    if (upcomingReminders.length > 0) {
      const upcomingEmployees = upcomingReminders
        .map((r) => employees.find((e) => e.id === r.employeeId))
        .filter((e): e is NonNullable<typeof e> => e !== undefined)

      try {
        await sendBirthdayReminderToHR(upcomingEmployees, 'emp_018')
        console.log(
          `[Cron] Sent upcoming birthday reminder for ${upcomingEmployees.length} employees`,
        )
      } catch (error) {
        console.error(
          '[Cron] Failed to send upcoming birthday reminder:',
          error,
        )
      }
    }
  } catch (error) {
    console.error('[Cron] Error in upcoming birthday check:', error)
  }
}

export function runManualBirthdayCheck(): void {
  console.log('[Cron] Running manual birthday check...')
  handleDailyBirthdayCheck()
}

export function runManualBudgetCheck(): void {
  console.log('[Cron] Running manual budget check...')
  handleWeeklyBudgetCheck()
}

export function getCronStatus(): {
  isRunning: boolean
  taskCount: number
} {
  return {
    isRunning,
    taskCount: scheduledTasks.length,
  }
}

export function getUpcomingBirthdays(daysAhead: number = 30) {
  return getBirthdayReminders(employees, daysAhead)
}
