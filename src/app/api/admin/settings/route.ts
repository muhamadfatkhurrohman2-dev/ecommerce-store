import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const storeSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  email: z.string().email(),
  phone: z.string().optional(),
  address: z.string().optional(),
  currency: z.enum(['IDR', 'USD']),
  timezone: z.enum(['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura']),
})

const shippingSchema = z.object({
  freeShippingThreshold: z.number().int().min(0),
  defaultShippingCost: z.number().int().min(0),
  codEnabled: z.boolean(),
  pickupEnabled: z.boolean(),
})

const paymentSchema = z.object({
  midtransEnabled: z.boolean(),
  midtransClientKey: z.string().optional(),
  midtransServerKey: z.string().optional(),
  stripeEnabled: z.boolean(),
  stripePublishableKey: z.string().optional(),
  stripeSecretKey: z.string().optional(),
})

const emailSchema = z.object({
  smtpHost: z.string().optional(),
  smtpPort: z.number().int().min(1).max(65535),
  smtpUser: z.string().optional(),
  smtpPassword: z.string().optional(),
  fromEmail: z.string().email().optional().or(z.literal('')),
  fromName: z.string().optional(),
})

const notificationsSchema = z.object({
  orderEmail: z.boolean(),
  orderSms: z.boolean(),
  lowStockEmail: z.boolean(),
  lowStockThreshold: z.number().int().min(1).max(1000),
})

const seoSchema = z.object({
  metaTitle: z.string().max(60).optional(),
  metaDescription: z.string().max(160).optional(),
  metaKeywords: z.string().optional(),
  ogImage: z.string().url().optional().or(z.literal('')),
})

const settingsSchema = z.object({
  store: storeSchema,
  shipping: shippingSchema,
  payment: paymentSchema,
  email: emailSchema,
  notifications: notificationsSchema,
  seo: seoSchema,
})

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'MANAGER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch settings from database (using Setting model)
    const settings = await prisma.setting.findMany()

    // Transform to nested object structure
    const settingsMap = new Map(settings.map(s => [s.key, s.value]))

    const result = {
      store: {
        name: settingsMap.get('store.name') || '',
        description: settingsMap.get('store.description') || '',
        email: settingsMap.get('store.email') || '',
        phone: settingsMap.get('store.phone') || '',
        address: settingsMap.get('store.address') || '',
        currency: settingsMap.get('store.currency') || 'IDR',
        timezone: settingsMap.get('store.timezone') || 'Asia/Jakarta',
      },
      shipping: {
        freeShippingThreshold: parseInt(settingsMap.get('shipping.freeShippingThreshold') || '500000'),
        defaultShippingCost: parseInt(settingsMap.get('shipping.defaultShippingCost') || '15000'),
        codEnabled: settingsMap.get('shipping.codEnabled') === 'true',
        pickupEnabled: settingsMap.get('shipping.pickupEnabled') === 'true',
      },
      payment: {
        midtransEnabled: settingsMap.get('payment.midtransEnabled') === 'true',
        midtransClientKey: settingsMap.get('payment.midtransClientKey') || '',
        midtransServerKey: settingsMap.get('payment.midtransServerKey') || '',
        stripeEnabled: settingsMap.get('payment.stripeEnabled') === 'true',
        stripePublishableKey: settingsMap.get('payment.stripePublishableKey') || '',
        stripeSecretKey: settingsMap.get('payment.stripeSecretKey') || '',
      },
      email: {
        smtpHost: settingsMap.get('email.smtpHost') || '',
        smtpPort: parseInt(settingsMap.get('email.smtpPort') || '587'),
        smtpUser: settingsMap.get('email.smtpUser') || '',
        smtpPassword: settingsMap.get('email.smtpPassword') || '',
        fromEmail: settingsMap.get('email.fromEmail') || '',
        fromName: settingsMap.get('email.fromName') || '',
      },
      notifications: {
        orderEmail: settingsMap.get('notifications.orderEmail') !== 'false',
        orderSms: settingsMap.get('notifications.orderSms') === 'true',
        lowStockEmail: settingsMap.get('notifications.lowStockEmail') !== 'false',
        lowStockThreshold: parseInt(settingsMap.get('notifications.lowStockThreshold') || '10'),
      },
      seo: {
        metaTitle: settingsMap.get('seo.metaTitle') || '',
        metaDescription: settingsMap.get('seo.metaDescription') || '',
        metaKeywords: settingsMap.get('seo.metaKeywords') || '',
        ogImage: settingsMap.get('seo.ogImage') || '',
      },
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('Admin settings GET error:', error)
    return NextResponse.json({ error: 'Gagal memuat pengaturan' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validated = settingsSchema.parse(body)

    // Save each setting as a separate record
    const settingsToSave = [
      { key: 'store.name', value: validated.store.name },
      { key: 'store.description', value: validated.store.description },
      { key: 'store.email', value: validated.store.email },
      { key: 'store.phone', value: validated.store.phone },
      { key: 'store.address', value: validated.store.address },
      { key: 'store.currency', value: validated.store.currency },
      { key: 'store.timezone', value: validated.store.timezone },
      { key: 'shipping.freeShippingThreshold', value: validated.shipping.freeShippingThreshold.toString() },
      { key: 'shipping.defaultShippingCost', value: validated.shipping.defaultShippingCost.toString() },
      { key: 'shipping.codEnabled', value: validated.shipping.codEnabled.toString() },
      { key: 'shipping.pickupEnabled', value: validated.shipping.pickupEnabled.toString() },
      { key: 'payment.midtransEnabled', value: validated.payment.midtransEnabled.toString() },
      { key: 'payment.midtransClientKey', value: validated.payment.midtransClientKey },
      { key: 'payment.midtransServerKey', value: validated.payment.midtransServerKey },
      { key: 'payment.stripeEnabled', value: validated.payment.stripeEnabled.toString() },
      { key: 'payment.stripePublishableKey', value: validated.payment.stripePublishableKey },
      { key: 'payment.stripeSecretKey', value: validated.payment.stripeSecretKey },
      { key: 'email.smtpHost', value: validated.email.smtpHost },
      { key: 'email.smtpPort', value: validated.email.smtpPort.toString() },
      { key: 'email.smtpUser', value: validated.email.smtpUser },
      { key: 'email.smtpPassword', value: validated.email.smtpPassword },
      { key: 'email.fromEmail', value: validated.email.fromEmail },
      { key: 'email.fromName', value: validated.email.fromName },
      { key: 'notifications.orderEmail', value: validated.notifications.orderEmail.toString() },
      { key: 'notifications.orderSms', value: validated.notifications.orderSms.toString() },
      { key: 'notifications.lowStockEmail', value: validated.notifications.lowStockEmail.toString() },
      { key: 'notifications.lowStockThreshold', value: validated.notifications.lowStockThreshold.toString() },
      { key: 'seo.metaTitle', value: validated.seo.metaTitle },
      { key: 'seo.metaDescription', value: validated.seo.metaDescription },
      { key: 'seo.metaKeywords', value: validated.seo.metaKeywords },
      { key: 'seo.ogImage', value: validated.seo.ogImage },
    ]

    await prisma.$transaction(
      settingsToSave.map(setting =>
        prisma.setting.upsert({
          where: { key: setting.key },
          update: { value: setting.value },
          create: setting,
        })
      )
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Admin settings POST error:', error)
    return NextResponse.json({ error: 'Gagal menyimpan pengaturan' }, { status: 500 })
  }
}