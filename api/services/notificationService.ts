import type { Notification, Employee, Order } from '../types/index.js'
import { notifications, employees } from '../data/mockData.js'
import { generateId } from '../utils/helpers.js'

type NotificationType = 'email' | 'sms' | 'wechat'

interface SendNotificationParams {
  type: NotificationType
  title: string
  content: string
  recipientId: string
  recipientName: string
}

export async function sendNotification(
  params: SendNotificationParams,
): Promise<Notification> {
  const { type, title, content, recipientId, recipientName } = params

  const notification: Notification = {
    id: generateId('notif'),
    type,
    title,
    content,
    recipientId,
    recipientName,
    isRead: false,
    createdAt: new Date().toISOString(),
  }

  switch (type) {
    case 'email':
      await mockSendEmail(recipientName, title, content)
      break
    case 'sms':
      await mockSendSms(recipientName, content)
      break
    case 'wechat':
      await mockSendWechat(recipientName, content)
      break
  }

  notifications.push(notification)

  console.log(
    `[Notification] Sent ${type} to ${recipientName}: ${title}`,
  )

  return notification
}

async function mockSendEmail(
  to: string,
  subject: string,
  body: string,
): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`[Email Mock] To: ${to}, Subject: ${subject}`)
      console.log(`[Email Mock] Body: ${body}`)
      resolve()
    }, 100)
  })
}

async function mockSendSms(to: string, content: string): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`[SMS Mock] To: ${to}, Content: ${content}`)
      resolve()
    }, 100)
  })
}

async function mockSendWechat(to: string, content: string): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`[WeChat Mock] To: ${to}, Content: ${content}`)
      resolve()
    }, 100)
  })
}

export async function sendBirthdayWish(employee: Employee): Promise<void> {
  const content = `亲爱的${employee.name}，在这特别的日子里，祝您生日快乐！愿您在新的一岁里身体健康、工作顺利、万事如意！请登录生日管理系统选择您的生日礼物。`

  await sendNotification({
    type: 'email',
    title: '生日快乐！',
    content,
    recipientId: employee.id,
    recipientName: employee.name,
  })

  await sendNotification({
    type: 'sms',
    title: '生日祝福',
    content: `${employee.name}您好，祝您生日快乐！请登录系统选择生日礼物。`,
    recipientId: employee.id,
    recipientName: employee.name,
  })
}

export async function sendOrderApprovalNotification(
  order: Order,
  approverId: string,
): Promise<void> {
  const approver = employees.find((e) => e.id === approverId)
  if (!approver) return

  const content = `您有一个新的订单待审批：\n申请人：${order.employeeName}\n部门：${order.departmentName}\n礼品：${order.giftName}\n数量：${order.quantity}\n金额：¥${order.totalAmount}`

  await sendNotification({
    type: 'wechat',
    title: '订单审批通知',
    content,
    recipientId: approverId,
    recipientName: approver.name,
  })

  await sendNotification({
    type: 'email',
    title: '新订单待审批',
    content,
    recipientId: approverId,
    recipientName: approver.name,
  })
}

export async function sendOrderStatusNotification(
  order: Order,
  status: string,
  rejectedReason?: string,
): Promise<void> {
  const employee = employees.find((e) => e.id === order.employeeId)
  if (!employee) return

  let title = ''
  let content = ''

  switch (status) {
    case 'approved':
      title = '订单已通过'
      content = `您好，您的生日礼物订单（${order.giftName}）已通过审批，预计3个工作日内送达。`
      break
    case 'rejected':
      title = '订单已拒绝'
      content = `您好，您的生日礼物订单（${order.giftName}）已被拒绝，原因：${rejectedReason || '暂无说明'}。`
      break
    case 'delivered':
      title = '订单已送达'
      content = `您好，您的生日礼物（${order.giftName}）已送达，请查收！`
      break
  }

  if (title && content) {
    await sendNotification({
      type: 'email',
      title,
      content,
      recipientId: employee.id,
      recipientName: employee.name,
    })

    await sendNotification({
      type: 'sms',
      title,
      content: `${employee.name}您好，${content}`,
      recipientId: employee.id,
      recipientName: employee.name,
    })
  }
}

export async function sendBirthdayReminderToHR(
  upcomingBirthdays: Employee[],
  hrEmployeeId: string,
): Promise<void> {
  const hr = employees.find((e) => e.id === hrEmployeeId)
  if (!hr) return

  const list = upcomingBirthdays
    .map(
      (e, i) =>
        `${i + 1}. ${e.name}（${e.departmentName}）- ${e.birthday.slice(5)}`,
    )
    .join('\n')

  const content = `未来7天有以下员工过生日：\n${list}\n请及时关注并准备相关事宜。`

  await sendNotification({
    type: 'wechat',
    title: '员工生日提醒',
    content,
    recipientId: hrEmployeeId,
    recipientName: hr.name,
  })

  await sendNotification({
    type: 'email',
    title: '即将过生日员工提醒',
    content,
    recipientId: hrEmployeeId,
    recipientName: hr.name,
  })
}

export async function sendBudgetWarning(
  departmentName: string,
  usedPercentage: number,
  recipientId: string,
  recipientName: string,
): Promise<void> {
  const content = `预算预警：${departmentName}年度预算已使用${usedPercentage.toFixed(1)}%，请注意控制开支。`

  await sendNotification({
    type: 'wechat',
    title: '预算预警通知',
    content,
    recipientId,
    recipientName,
  })
}

export function getNotificationsByRecipient(
  recipientId: string,
  isRead?: boolean,
): Notification[] {
  return notifications.filter(
    (n) =>
      n.recipientId === recipientId &&
      (isRead === undefined || n.isRead === isRead),
  )
}

export function markNotificationAsRead(notificationId: string): boolean {
  const notification = notifications.find((n) => n.id === notificationId)
  if (notification) {
    notification.isRead = true
    return true
  }
  return false
}

export function markAllNotificationsAsRead(recipientId: string): number {
  const unread = notifications.filter(
    (n) => n.recipientId === recipientId && !n.isRead,
  )
  unread.forEach((n) => {
    n.isRead = true
  })
  return unread.length
}

export function getUnreadCount(recipientId: string): number {
  return notifications.filter((n) => n.recipientId === recipientId && !n.isRead)
    .length
}
