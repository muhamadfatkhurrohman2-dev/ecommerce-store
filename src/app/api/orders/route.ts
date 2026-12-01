import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateOrderNumber } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const body = await request.json()

    const {
      items,
      shippingAddress,
      contactEmail,
      notes,
      shippingId,
      paymentId,
      couponCode,
      subtotal,
      discountAmount,
      shippingCost,
      paymentFee,
      total,
    } = body

    // Validation
    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: 'Keranjang kosong' },
        { status: 400 }
      )
    }

    if (!shippingAddress || !contactEmail) {
      return NextResponse.json(
        { error: 'Alamat pengiriman dan email wajib diisi' },
        { status: 400 }
      )
    }

    // Generate order number
    const orderNumber = await generateOrderNumber()

    // Validate and prepare order items
    const orderItems = []
    for (const item of items) {
      // Verify product and variant exist and have stock
      const variant = await prisma.productVariant.findUnique({
        where: { id: item.variantId },
        include: { product: true },
      })

      if (!variant || !variant.isActive || !variant.product.isActive) {
        return NextResponse.json(
          { error: `Produk ${item.name} tidak tersedia` },
          { status: 400 }
        )
      }

      if (variant.quantity < item.quantity) {
        return NextResponse.json(
          { error: `Stok ${item.name} tidak mencukupi (tersedia: ${variant.quantity})` },
          { status: 400 }
        )
      }

      orderItems.push({
        productId: item.productId,
        variantId: item.variantId,
        name: item.name,
        slug: item.slug,
        price: item.price,
        compareAtPrice: item.compareAtPrice,
        quantity: item.quantity,
        variantName: item.variantName,
        variantAttributes: item.variantAttributes,
        image: item.image,
      })
    }

    // Validate coupon if provided
    let coupon = null
    if (couponCode) {
      coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.toUpperCase() },
      })

      if (!coupon || !coupon.isActive) {
        return NextResponse.json(
          { error: 'Kode kupon tidak valid' },
          { status: 400 }
        )
      }

      const now = new Date()
      if (coupon.validFrom && new Date(coupon.validFrom) > now) {
        return NextResponse.json(
          { error: 'Kupon belum berlaku' },
          { status: 400 }
        )
      }

      if (coupon.validUntil && new Date(coupon.validUntil) < now) {
        return NextResponse.json(
          { error: 'Kupon sudah kedaluwarsa' },
          { status: 400 }
        )
      }

      if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
        return NextResponse.json(
          { error: `Minimum pembelian ${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(coupon.minOrderAmount)}` },
          { status: 400 }
        )
      }

      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        return NextResponse.json(
          { error: 'Kupon sudah habis digunakan' },
          { status: 400 }
        )
      }
    }

    // Create order in transaction
    const order = await prisma.$transaction(async (tx) => {
      // Create order
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: session?.user?.id || null,
          status: 'PENDING',
          paymentStatus: 'PENDING',
          subtotal,
          discountAmount,
          shippingCost,
          paymentFee,
          total,
          currency: 'IDR',
          shippingAddress: {
            create: {
              recipientName: shippingAddress.recipientName,
              phone: shippingAddress.phone,
              province: shippingAddress.province,
              city: shippingAddress.city,
              district: shippingAddress.district,
              village: shippingAddress.village,
              detail: shippingAddress.detail,
              postalCode: shippingAddress.postalCode,
            },
          },
          contactEmail,
          notes,
          shippingMethod: shippingId,
          paymentMethod: paymentId,
          couponCode: couponCode || null,
          items: {
            create: orderItems.map(item => ({
              productId: item.productId,
              variantId: item.variantId,
              name: item.name,
              slug: item.slug,
              price: item.price,
              compareAtPrice: item.compareAtPrice,
              quantity: item.quantity,
              variantName: item.variantName,
              variantAttributes: item.variantAttributes,
              image: item.image,
            })),
          },
        },
        include: {
          items: true,
          shippingAddress: true,
        },
      })

      // Update stock
      for (const item of orderItems) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { quantity: { decrement: item.quantity } },
        })

        // Update product order count
        await tx.product.update({
          where: { id: item.productId },
          data: { orderCount: { increment: item.quantity } },
        })
      }

      // Update coupon usage
      if (coupon) {
        await tx.coupon.update({
          where: { id: coupon.id },
          data: { usedCount: { increment: 1 } },
        })
      }

      // Create payment record
      await tx.payment.create({
        data: {
          orderId: newOrder.id,
          amount: total,
          method: paymentId,
          status: 'PENDING',
        },
      })

      // Create shipment record
      await tx.shipment.create({
        data: {
          orderId: newOrder.id,
          courier: shippingId.split('_')[0].toUpperCase(),
          service: shippingId,
          status: 'PENDING',
          shippingCost,
        },
      })

      return newOrder
    })

    // TODO: Send order confirmation email
    // await sendOrderConfirmationEmail(order)

    return NextResponse.json({
      message: 'Pesanan berhasil dibuat',
      orderNumber: order.orderNumber,
      orderId: order.id,
    })
  } catch (error) {
    console.error('Order creation error:', error)
    return NextResponse.json(
      { error: 'Gagal membuat pesanan, silakan coba lagi' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const { searchParams } = new URL(request.url)

    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '10')))
    const status = searchParams.get('status')
    const skip = (page - 1) * limit

    const where: any = {}

    if (session?.user?.role === 'ADMIN') {
      // Admin can see all orders
    } else if (session?.user?.id) {
      where.userId = session.user.id
    } else {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    if (status) {
      where.status = status
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          items: {
            select: {
              id: true,
              name: true,
              slug: true,
              price: true,
              quantity: true,
              variantName: true,
              image: true,
            },
          },
          shippingAddress: true,
          payments: {
            select: {
              id: true,
              method: true,
              status: true,
              paidAt: true,
            },
          },
          shipment: {
            select: {
              id: true,
              courier: true,
              trackingNumber: true,
              status: true,
            },
          },
        },
      }),
      prisma.order.count({ where }),
    ])

    return NextResponse.json({
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data pesanan' },
      { status: 500 }
    )
  }
}