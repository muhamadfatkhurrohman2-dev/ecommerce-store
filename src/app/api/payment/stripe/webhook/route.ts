import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getStripeClient, constructWebhookEvent, isPaymentSuccessful, isPaymentFailed } from '@/lib/stripe'

export async function POST(request: NextRequest) {
  try {
    const payload = await request.text()
    const signature = request.headers.get('stripe-signature')

    if (!signature) {
      return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
    }

    // Get Stripe config from settings
    const [secretKeySetting, webhookSecretSetting] = await Promise.all([
      prisma.setting.findUnique({ where: { key: 'payment.stripeSecretKey' } }),
      prisma.setting.findUnique({ where: { key: 'payment.stripeWebhookSecret' } }),
    ])

    if (!secretKeySetting?.value || !webhookSecretSetting?.value) {
      console.error('Stripe not configured')
      return NextResponse.json({ error: 'Stripe not configured' }, { status: 500 })
    }

    const stripeConfig = {
      publishableKey: '',
      secretKey: secretKeySetting.value,
      webhookSecret: webhookSecretSetting.value,
    }

    // Verify webhook signature
    let event
    try {
      event = constructWebhookEvent(stripeConfig, payload, signature)
    } catch (err) {
      console.error('Invalid Stripe signature:', err)
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    // Handle different event types
    if (isPaymentSuccessful(event)) {
      const session = event.data.object as any
      const orderId = session.metadata?.orderId

      if (!orderId) {
        console.error('No orderId in session metadata')
        return NextResponse.json({ error: 'No orderId in metadata' }, { status: 400 })
      }

      const order = await prisma.order.findUnique({
        where: { orderNumber: orderId },
        include: { items: { include: { product: true, variant: true } } },
      })

      if (!order) {
        console.error(`Order not found: ${orderId}`)
        return NextResponse.json({ error: 'Order not found' }, { status: 404 })
      }

      // Check amount matches (Stripe amounts are in cents)
      const stripeAmount = session.amount_total || 0
      const orderAmount = Math.round(Number(order.total) * (order.currency === 'IDR' ? 1 : 100))

      if (stripeAmount !== orderAmount) {
        console.error(`Amount mismatch: ${stripeAmount} vs ${orderAmount}`)
        return NextResponse.json({ error: 'Amount mismatch' }, { status: 400 })
      }

      await prisma.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: 'PAID',
            status: 'CONFIRMED',
            paymentReference: session.id,
          },
        })

        // Create payment record
        await tx.payment.create({
          data: {
            orderId: order.id,
            amount: Number(order.total),
            method: 'Kartu Kredit',
            provider: 'STRIPE',
            providerRef: session.id,
            status: 'PAID',
            rawResponse: event,
          },
        })

        // Create shipment
        await tx.shipment.create({
          data: {
            orderId: order.id,
            status: 'PENDING',
            shippingCost: Number(order.shipping),
            address: order.shippingAddress as any,
          },
        })

        // Update coupon usage if used
        if (order.couponId) {
          await tx.coupon.update({
            where: { id: order.couponId },
            data: { usedCount: { increment: 1 } },
          })
        }
      })
    } else if (isPaymentFailed(event)) {
      const session = event.data.object as any
      const orderId = session.metadata?.orderId

      if (orderId) {
        const order = await prisma.order.findUnique({
          where: { orderNumber: orderId },
          include: { items: { include: { product: true, variant: true } } },
        })

        if (order) {
          await prisma.$transaction(async (tx) => {
            await tx.order.update({
              where: { id: order.id },
              data: {
                paymentStatus: 'FAILED',
                status: 'CANCELLED',
              },
            })

            await tx.payment.create({
              data: {
                orderId: order.id,
                amount: Number(order.total),
                method: 'Kartu Kredit',
                provider: 'STRIPE',
                providerRef: session.id,
                status: 'FAILED',
                rawResponse: event,
              },
            })

            // Restore stock on failed payment
            await Promise.all(
              order.items.map(item =>
                tx.product.update({
                  where: { id: item.productId },
                  data: { stock: { increment: item.quantity } },
                })
              )
            )

            if (order.items.some(i => i.variantId)) {
              await Promise.all(
                order.items.filter(i => i.variantId).map(item =>
                  tx.productVariant.update({
                    where: { id: item.variantId! },
                    data: { stock: { increment: item.quantity } },
                  })
                )
              )
            }
          })
        }
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Stripe webhook error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}