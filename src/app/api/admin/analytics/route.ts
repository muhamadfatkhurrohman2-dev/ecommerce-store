import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'MANAGER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || '7d'

    // Calculate date range
    const now = new Date()
    let startDate = new Date()
    let prevStartDate = new Date()

    switch (period) {
      case '7d':
        startDate.setDate(now.getDate() - 7)
        prevStartDate.setDate(startDate.getDate() - 7)
        break
      case '30d':
        startDate.setDate(now.getDate() - 30)
        prevStartDate.setDate(startDate.getDate() - 30)
        break
      case '90d':
        startDate.setDate(now.getDate() - 90)
        prevStartDate.setDate(startDate.getDate() - 90)
        break
      case '1y':
        startDate = new Date(now.getFullYear(), 0, 1)
        prevStartDate = new Date(now.getFullYear() - 1, 0, 1)
        break
    }

    // Current period data
    const [currentOrders, currentUsers, currentOrderItems, prevOrders, prevUsers] = await Promise.all([
      prisma.order.findMany({
        where: { createdAt: { gte: startDate, lte: now } },
        include: { items: true },
      }),
      prisma.user.findMany({
        where: { createdAt: { gte: startDate, lte: now } },
      }),
      prisma.orderItem.findMany({
        where: { order: { createdAt: { gte: startDate, lte: now } } },
        include: { product: { include: { category: true } } },
      }),
      prisma.order.findMany({
        where: { createdAt: { gte: prevStartDate, lt: startDate } },
      }),
      prisma.user.count({
        where: { createdAt: { gte: prevStartDate, lt: startDate } },
      }),
    ])

    // Calculate metrics
    const totalRevenue = currentOrders.reduce((sum, o) => sum + Number(o.total), 0)
    const totalOrders = currentOrders.length
    const totalCustomers = currentUsers.length
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

    const prevRevenue = prevOrders.reduce((sum, o) => sum + Number(o.total), 0)
    const prevOrdersCount = prevOrders.length

    const revenueChange = prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : 0
    const ordersChange = prevOrdersCount > 0 ? ((totalOrders - prevOrdersCount) / prevOrdersCount) * 100 : 0
    const customersChange = prevUsers > 0 ? ((totalCustomers - prevUsers) / prevUsers) * 100 : 0

    // Generate daily data points
    const dayCount = period === '7d' ? 7 : period === '30d' ? 30 : period === '90d' ? 90 : 365
    const revenueData: { date: string; value: number }[] = []
    const ordersData: { date: string; value: number }[] = []
    const customersData: { date: string; value: number }[] = []
    const conversionData: { date: string; value: number }[] = []

    for (let i = 0; i < dayCount; i++) {
      const date = new Date(startDate)
      date.setDate(date.getDate() + i)
      const nextDate = new Date(date)
      nextDate.setDate(nextDate.getDate() + 1)

      const dayOrders = currentOrders.filter(o =>
        new Date(o.createdAt) >= date && new Date(o.createdAt) < nextDate
      )
      const dayRevenue = dayOrders.reduce((sum, o) => sum + Number(o.total), 0)
      const dayCustomers = currentUsers.filter(u =>
        new Date(u.createdAt) >= date && new Date(u.createdAt) < nextDate
      ).length

      revenueData.push({ date: date.toISOString().split('T')[0], value: dayRevenue })
      ordersData.push({ date: date.toISOString().split('T')[0], value: dayOrders.length })
      customersData.push({ date: date.toISOString().split('T')[0], value: dayCustomers })
      conversionData.push({ date: date.toISOString().split('T')[0], value: dayOrders.length > 0 ? 2.5 : 0 }) // Mock conversion
    }

    // Top products
    const productSales = new Map<string, { sales: number; revenue: number; name: string }>()
    currentOrderItems.forEach(item => {
      const key = item.productId
      const existing = productSales.get(key) || { sales: 0, revenue: 0, name: item.product.name }
      existing.sales += item.quantity
      existing.revenue += Number(item.price) * item.quantity
      productSales.set(key, existing)
    })

    const topProducts = Array.from(productSales.entries())
      .map(([id, data]) => ({ name: data.name, sales: data.sales, revenue: data.revenue }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 10)

    // Top categories
    const categorySales = new Map<string, { sales: number; revenue: number; name: string }>()
    currentOrderItems.forEach(item => {
      const catName = item.product.category?.name || 'Lainnya'
      const existing = categorySales.get(catName) || { sales: 0, revenue: 0, name: catName }
      existing.sales += item.quantity
      existing.revenue += Number(item.price) * item.quantity
      categorySales.set(catName, existing)
    })

    const topCategories = Array.from(categorySales.entries())
      .map(([name, data]) => ({ name, sales: data.sales, revenue: data.revenue }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 10)

    return NextResponse.json({
      revenue: revenueData,
      orders: ordersData,
      customers: customersData,
      conversion: conversionData,
      topProducts,
      topCategories,
      summary: {
        totalRevenue,
        totalOrders,
        totalCustomers,
        avgOrderValue,
        revenueChange: Math.round(revenueChange * 10) / 10,
        ordersChange: Math.round(ordersChange * 10) / 10,
        customersChange: Math.round(customersChange * 10) / 10,
        conversionChange: 0.5, // Mock
      },
    })
  } catch (error) {
    console.error('Admin analytics GET error:', error)
    return NextResponse.json({ error: 'Gagal memuat analytics' }, { status: 500 })
  }
}