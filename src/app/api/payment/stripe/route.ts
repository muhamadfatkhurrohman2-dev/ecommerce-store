import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getStripeClient, createCheckoutSession, StripeCheckoutSessionRequest } from '@/lib/stripe'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || !(session.user as any).id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { orderId } = body

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID diperlukan' }, { status: 400 })
    }

    // Fetch order with items
    const order = await prisma.order.findUnique({
      where: { orderNumber: orderId },
      include: {
        items: {
          include: {
            product: true,
            variant: true,
          },
        },
        user: true,
        address: true,
      },
    })

    if (!order) {
      return NextResponse.json({ error: 'Pesanan tidak ditemukan' }, { status: 404 })
    }

    // Verify order belongs to user
    if (order.userId !== (session.user as any).id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Check if order is already paid
    if (order.paymentStatus === 'PAID') {
      return NextResponse.json({ error: 'Pesanan sudah dibayar' }, { status: 400 })
    }

    // Get Stripe config from settings
    const stripeEnabled = await prisma.setting.findUnique({
      where: { key: 'payment.stripeEnabled' },
    })

    if (!stripeEnabled || stripeEnabled.value !== 'true') {
      return NextResponse.json({ error: 'Stripe tidak diaktifkan' }, { status: 400 })
    }

    const [publishableKeySetting, secretKeySetting, webhookSecretSetting] = await Promise.all([
      prisma.setting.findUnique({ where: { key: 'payment.stripePublishableKey' } }),
      prisma.setting.findUnique({ where: { key: 'payment.stripeSecretKey' } }),
      prisma.setting.findUnique({ where: { key: 'payment.stripeWebhookSecret' } }),
    ])

    if (!publishableKeySetting?.value || !secretKeySetting?.value) {
      return NextResponse.json({ error: 'Konfigurasi Stripe tidak lengkap' }, { status: 500 })
    }

    const stripeConfig = {
      publishableKey: publishableKeySetting.value,
      secretKey: secretKeySetting.value,
      webhookSecret: webhookSecretSetting?.value || '',
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

    const checkoutRequest: StripeCheckoutSessionRequest = {
      orderId: order.orderNumber,
      amount: Number(order.total),
      currency: order.currency,
      customerEmail: order.user.email,
      customerName: order.user.name || undefined,
      metadata: {
        orderId: order.orderNumber,
        userId: order.userId || '',
      },
      successUrl: `${baseUrl}/checkout/success?order=${order.orderNumber}`,
      cancelUrl: `${baseUrl}/checkout?error=payment_cancelled`,
    }

    const { sessionId, url } = await createCheckoutSession(stripeConfig, checkoutRequest)

    // Update order with payment info
    await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentReference: sessionId,
      },
    })

    return NextResponse.json({
      sessionId,
      url,
      publishableKey: stripeConfig.publishableKey,
    })
  } catch (error) {
    console.error('Stripe payment error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal membuat pembayaran Stripe' },
      { status: 500 }
    )
  }
}