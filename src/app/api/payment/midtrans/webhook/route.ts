import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { MidtransClient, createMidtransClient, MidtransNotification } from '@/lib/midtrans'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const notification = body as MidtransNotification

    // Get Midtrans config from settings
    const [clientKeySetting, serverKeySetting, isProductionSetting] = await Promise.all([
      prisma.setting.findUnique({ where: { key: 'payment.midtransClientKey' } }),
      prisma.setting.findUnique({ where: { key: 'payment.midtransServerKey' } }),
      prisma.setting.findUnique({ where: { key: 'payment.midtransIsProduction' } }),
    ])

    if (!clientKeySetting?.value || !serverKeySetting?.value) {
      console.error('Midtrans not configured')
      return NextResponse.json({ error: 'Midtrans not configured' }, { status: 500 })
    }

    const midtrans = createMidtransClient({
      clientKey: clientKeySetting.value,
      serverKey: serverKeySetting.value,
      isProduction: isProductionSetting?.value === 'true',
    })

    // Verify signature
    if (!midtrans.verifySignature(notification)) {
      console.error('Invalid Midtrans signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    const { order_id, transaction_status, fraud_status, payment_type, transaction_id, gross_amount } = notification

    // Find order
    const order = await prisma.order.findUnique({
      where: { orderNumber: order_id },
      include: { items: { include: { product: true, variant: true } } },
    })

    if (!order) {
      console.error(`Order not found: ${order_id}`)
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Check amount matches
    if (Math.abs(Number(gross_amount) - Number(order.total)) > 1) {
      console.error(`Amount mismatch: ${gross_amount} vs ${order.total}`)
      return NextResponse.json({ error: 'Amount mismatch' }, { status: 400 })
    }

    let newPaymentStatus = order.paymentStatus
    let newOrderStatus = order.status

    if (midtrans.isTransactionSuccess(transaction_status, fraud_status)) {
      newPaymentStatus = 'PAID'
      newOrderStatus = 'CONFIRMED'
    } else if (midtrans.isTransactionFailed(transaction_status, fraud_status)) {
      newPaymentStatus = 'FAILED'
      newOrderStatus = 'CANCELLED'

      // Restore stock on failed payment
      await Promise.all(
        order.items.map(item =>
          prisma.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          })
        )
      )

      if (order.items.some(i => i.variantId)) {
        await Promise.all(
          order.items.filter(i => i.variantId).map(item =>
            prisma.productVariant.update({
              where: { id: item.variantId! },
              data: { stock: { increment: item.quantity } },
            })
          )
        )
      }
    } else if (midtrans.isTransactionPending(transaction_status)) {
      newPaymentStatus = 'PENDING'
      newOrderStatus = 'PENDING'
    }

    // Update order and create payment record
    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: newPaymentStatus,
          status: newOrderStatus,
          paymentReference: transaction_id,
        },
      })

      // Create payment record
      await tx.payment.create({
        data: {
          orderId: order.id,
          amount: Number(gross_amount),
          method: midtrans.getPaymentMethodLabel(payment_type),
          provider: 'MIDTRANS',
          providerRef: transaction_id,
          status: newPaymentStatus,
          rawResponse: notification,
        },
      })

      // Create shipment if payment successful
      if (newPaymentStatus === 'PAID') {
        await tx.shipment.create({
          data: {
            orderId: order.id,
            status: 'PENDING',
            shippingCost: Number(order.shippingCost),
            address: order.address as any,
          },
        })

        // Update coupon usage if used
        if (order.couponId) {
          await tx.coupon.update({
            where: { id: order.couponId },
            data: { usedCount: { increment: 1 } },
          })
        }
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Midtrans webhook error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}