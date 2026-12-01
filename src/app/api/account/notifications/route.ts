import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const DEFAULT_NOTIFICATIONS = {
  emailOrders: true,
  emailPromotions: true,
  emailNewsletter: false,
  smsOrders: false,
  pushOrders: true,
}

const NOTIFICATION_KEYS = [
  'emailOrders',
  'emailPromotions',
  'emailNewsletter',
  'smsOrders',
  'pushOrders',
] as const

type NotificationKey = (typeof NOTIFICATION_KEYS)[number]

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const settings = await prisma.setting.findMany({
      where: {
        key: { startsWith: `notifications.${session.user.id}.` },
      },
    })

    const userNotifications: Record<string, boolean> = { ...DEFAULT_NOTIFICATIONS }

    for (const setting of settings) {
      const key = setting.key.replace(`notifications.${session.user.id}.`, '') as NotificationKey
      if (NOTIFICATION_KEYS.includes(key)) {
        userNotifications[key] = setting.value === 'true'
      }
    }

    return NextResponse.json({ settings: userNotifications })
  } catch (error) {
    console.error('Error fetching notifications:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil preferensi notifikasi' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()

    // Validate keys
    const validKeys = NOTIFICATION_KEYS.filter(key => key in body)

    // Update each notification setting
    await prisma.$transaction(
      validKeys.map(key =>
        prisma.setting.upsert({
          where: { key: `notifications.${session.user.id}.${key}` },
          update: { value: body[key] ? 'true' : 'false' },
          create: {
            key: `notifications.${session.user.id}.${key}`,
            value: body[key] ? 'true' : 'false',
            type: 'BOOLEAN',
            group: 'notifications',
            label: key,
          },
        })
      )
    )

    return NextResponse.json({ message: 'Preferensi notifikasi diperbarui' })
  } catch (error) {
    console.error('Error updating notifications:', error)
    return NextResponse.json(
      { error: 'Gagal memperbarui preferensi notifikasi' },
      { status: 500 }
    )
  }
}