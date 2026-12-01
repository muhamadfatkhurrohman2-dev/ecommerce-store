'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, ShoppingCart, Users, DollarSign, ArrowUpRight, ArrowDownRight, Calendar, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'

interface AnalyticsData {
  revenue: { date: string; value: number }[]
  orders: { date: string; value: number }[]
  customers: { date: string; value: number }[]
  conversion: { date: string; value: number }[]
  topProducts: { name: string; sales: number; revenue: number }[]
  topCategories: { name: string; sales: number; revenue: number }[]
  summary: {
    totalRevenue: number
    totalOrders: number
    totalCustomers: number
    avgOrderValue: number
    revenueChange: number
    ordersChange: number
    customersChange: number
    conversionChange: number
  }
}

export default function AdminAnalyticsPage() {
  const [period, setPeriod] = useState('7d')
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const fetchAnalytics = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/admin/analytics?period=${period}`)
      if (response.ok) {
        const result = await response.json()
        setData(result)
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchAnalytics()
  }, [period])

  const stats = data ? [
    {
      name: 'Total Pendapatan',
      value: data.summary.totalRevenue,
      change: data.summary.revenueChange,
      trend: data.summary.revenueChange >= 0 ? 'up' : 'down',
      icon: DollarSign,
      color: 'text-green-600 bg-green-100',
      isCurrency: true,
    },
    {
      name: 'Total Pesanan',
      value: data.summary.totalOrders,
      change: data.summary.ordersChange,
      trend: data.summary.ordersChange >= 0 ? 'up' : 'down',
      icon: ShoppingCart,
      color: 'text-blue-600 bg-blue-100',
      isCurrency: false,
    },
    {
      name: 'Pelanggan Baru',
      value: data.summary.totalCustomers,
      change: data.summary.customersChange,
      trend: data.summary.customersChange >= 0 ? 'up' : 'down',
      icon: Users,
      color: 'text-purple-600 bg-purple-100',
      isCurrency: false,
    },
    {
      name: 'Rata-rata Nilai Pesanan',
      value: data.summary.avgOrderValue,
      change: data.summary.conversionChange,
      trend: data.summary.conversionChange >= 0 ? 'up' : 'down',
      icon: TrendingUp,
      color: 'text-orange-600 bg-orange-100',
      isCurrency: true,
    },
  ] : []

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount)
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('id-ID').format(num)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-500 mt-1">Ringkasan performa toko</p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-gray-400" />
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Periode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">7 Hari Terakhir</SelectItem>
              <SelectItem value="30d">30 Hari Terakhir</SelectItem>
              <SelectItem value="90d">90 Hari Terakhir</SelectItem>
              <SelectItem value="1y">Tahun Ini</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">Loading...</CardTitle>
                <div className="h-4 w-4 animate-pulse bg-gray-200 rounded" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold animate-pulse bg-gray-200 h-8 w-3/4 rounded" />
              </CardContent>
            </Card>
          ))
        ) : (
          stats.map((stat) => {
            const Icon = stat.icon
            const TrendIcon = stat.trend === 'up' ? ArrowUpRight : ArrowDownRight
            return (
              <Card key={stat.name}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-500">{stat.name}</CardTitle>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">
                    {stat.isCurrency ? formatCurrency(stat.value) : formatNumber(stat.value)}
                  </div>
                  <p className={`text-xs font-medium mt-1 ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                    <TrendIcon className="h-3 w-3 inline mr-1" />
                    {Math.abs(stat.change).toFixed(1)}% vs periode sebelumnya
                  </p>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      {/* Charts Placeholder */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pendapatan ({period === '7d' ? '7 Hari' : period === '30d' ? '30 Hari' : period === '90d' ? '90 Hari' : 'Tahun Ini'})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80 flex items-center justify-center">
              {isLoading ? (
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              ) : data ? (
                <div className="text-center text-gray-500 w-full">
                  <TrendingUp className="mx-auto h-16 w-16 text-gray-300 mb-2" />
                  <p>Chart pendapatan akan ditampilkan di sini</p>
                  <p className="text-sm">Data tersedia: {data.revenue.length} titik data</p>
                  <p className="text-sm text-gray-400 mt-2">Integrasikan dengan Recharts atau Chart.js</p>
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pesanan & Konversi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80 flex items-center justify-center">
              {isLoading ? (
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              ) : data ? (
                <div className="text-center text-gray-500 w-full">
                  <ShoppingCart className="mx-auto h-16 w-16 text-gray-300 mb-2" />
                  <p>Chart pesanan & konversi akan ditampilkan di sini</p>
                  <p className="text-sm">Data tersedia: {data.orders.length} titik data</p>
                  <p className="text-sm text-gray-400 mt-2">Integrasikan dengan Recharts atau Chart.js</p>
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Products & Categories */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Produk Terlaris</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-12 animate-pulse bg-gray-100 rounded" />
                ))}
              </div>
            ) : data && data.topProducts.length > 0 ? (
              <div className="space-y-3">
                {data.topProducts.slice(0, 10).map((product, index) => (
                  <div key={product.name} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                    <span className="w-8 text-center font-bold text-gray-500">{index + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{product.name}</p>
                      <p className="text-sm text-gray-500">{product.sales} terjual</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{formatCurrency(product.revenue)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <ShoppingCart className="mx-auto h-12 w-12 text-gray-300 mb-2" />
                <p>Belum ada data penjualan</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Kategori Terlaris</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-12 animate-pulse bg-gray-100 rounded" />
                ))}
              </div>
            ) : data && data.topCategories.length > 0 ? (
              <div className="space-y-3">
                {data.topCategories.slice(0, 10).map((category, index) => (
                  <div key={category.name} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                    <span className="w-8 text-center font-bold text-gray-500">{index + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{category.name}</p>
                      <p className="text-sm text-gray-500">{category.sales} produk terjual</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{formatCurrency(category.revenue)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <TrendingUp className="mx-auto h-12 w-12 text-gray-300 mb-2" />
                <p>Belum ada data kategori</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}