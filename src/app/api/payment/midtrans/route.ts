import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { MidtransClient, MidtransSnapRequest, createMidtransClient } from '@/lib/midtrans'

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

    // Get Midtrans config from settings
    const midtransEnabled = await prisma.setting.findUnique({
      where: { key: 'payment.midtransEnabled' },
    })

    if (!midtransEnabled || midtransEnabled.value !== 'true') {
      return NextResponse.json({ error: 'Midtrans tidak diaktifkan' }, { status: 400 })
    }

    const [clientKeySetting, serverKeySetting, isProductionSetting] = await Promise.all([
      prisma.setting.findUnique({ where: { key: 'payment.midtransClientKey' } }),
      prisma.setting.findUnique({ where: { key: 'payment.midtransServerKey' } }),
      prisma.setting.findUnique({ where: { key: 'payment.midtransIsProduction' } }),
    ])

    if (!clientKeySetting?.value || !serverKeySetting?.value) {
      return NextResponse.json({ error: 'Konfigurasi Midtrans tidak lengkap' }, { status: 500 })
    }

    const midtrans = createMidtransClient({
      clientKey: clientKeySetting.value,
      serverKey: serverKeySetting.value,
      isProduction: isProductionSetting?.value === 'true',
    })

    // Prepare Midtrans request
    const snapRequest: MidtransSnapRequest = {
      transaction_details: {
        order_id: order.orderNumber,
        gross_amount: Number(order.total),
      },
      customer_details: {
        first_name: order.user.name || 'Pelanggan',
        email: order.user.email,
        phone: order.user.phone || undefined,
        billing_address: order.address ? {
          first_name: order.address.recipientName || order.user.name || 'Pelanggan',
          address: order.address.detail || order.address.addressLine1,
          city: order.address.city || order.address.district,
          postal_code: order.address.postalCode,
          country_code: 'IDN',
        } : undefined,
        shipping_address: order.address ? {
          first_name: order.address.recipientName || order.user.name || 'Pelanggan',
          address: order.address.detail || order.address.addressLine1,
          city: order.address.city || order.address.district,
          postal_code: order.address.postalCode,
          country_code: 'IDN',
        } : undefined,
      },
      item_details: order.items.map(item => ({
        id: item.productId,
        price: Number(item.price),
        quantity: item.quantity,
        name: item.product.name,
        category: item.product.category?.name || 'Lainnya',
      })),
      callbacks: {
        finish: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?order=${order.orderNumber}`,
        error: `${process.env.NEXT_PUBLIC_APP_URL}/checkout?error=payment_failed`,
        pending: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?order=${order.orderNumber}&status=pending`,
      },
    }

    const snapResponse = await midtrans.createTransaction(snapRequest)

    // Update order with payment info
    await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentReference: snapResponse.token,
      },
    })

    return NextResponse.json({
      snapToken: snapResponse.token,
      redirectUrl: snapResponse.redirect_url,
    })
  } catch (error) {
    console.error('Midtrans payment error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal membuat pembayaran' },
      { status: 500 }
    )
  }
}