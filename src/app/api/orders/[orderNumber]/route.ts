import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    const { orderNumber } = await params

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: {
          select: {
            id: true,
            productId: true,
            variantId: true,
            name: true,
            slug: true,
            price: true,
            compareAtPrice: true,
            quantity: true,
            variantName: true,
            variantAttributes: true,
            image: true,
          },
        },
        shippingAddress: true,
        payments: {
          select: {
            id: true,
            method: true,
            amount: true,
            status: true,
            paidAt: true,
            transactionId: true,
            midtransToken: true,
            midtransRedirectUrl: true,
          },
        },
        shipment: {
          select: {
            id: true,
            courier: true,
            service: true,
            trackingNumber: true,
            status: true,
            shippedAt: true,
            deliveredAt: true,
            shippingCost: true,
            notes: true,
          },
        },
        coupon: {
          select: {
            code: true,
            discountType: true,
            discountValue: true,
          },
        },
      },
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Pesanan tidak ditemukan' },
        { status: 404 }
      )
    }

    // Check authorization
    if (session?.user?.role !== 'ADMIN' && order.userId !== session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    // Format response
    const formattedOrder = {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      subtotal: order.subtotal,
      discountAmount: order.discountAmount,
      shippingCost: order.shippingCost,
      paymentFee: order.paymentFee,
      total: order.total,
      currency: order.currency,
      shippingAddress: order.shippingAddress,
      contactEmail: order.contactEmail,
      notes: order.notes,
      shippingMethod: order.shippingMethod,
      paymentMethod: order.paymentMethod,
      coupon: order.coupon,
      items: order.items,
      payments: order.payments,
      shipment: order.shipment,
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
      estimatedDelivery: order.estimatedDelivery?.toISOString() || null,
    }

    return NextResponse.json({ order: formattedOrder })
  } catch (error) {
    console.error('Error fetching order:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil detail pesanan' },
      { status: 500 }
    )
  }
}