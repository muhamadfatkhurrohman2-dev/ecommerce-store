'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Package, Heart, CreditCard, MapPin, ArrowRight, Loader2, Calendar, Truck, AlertCircle, CheckCircle, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatDate } from '@/lib/utils'

interface Order {
  id: string
  orderNumber: string
  status: string
  paymentStatus: string
  total: number
  createdAt: string
  items: Array<{ name: string; quantity: number; image: string }>
}

interface Stats {
  totalOrders: number
  pendingOrders: number
  wishlistCount: number
  savedAddresses: number
}

export default function AccountDashboardPage() {
  const [stats, setStats] = useState<Stats>({
    totalOrders: 0,
    pendingOrders: 0,
    wishlistCount: 0,
    savedAddresses: 0,
  })
  const [recentOrders, setRecentOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, ordersRes] = await Promise.all([
          fetch('/api/account/stats'),
          fetch('/api/account/orders?limit=5'),
        ])

        if (statsRes.ok) {
          const data = await statsRes.json()
          setStats(data.stats)
        }
        if (ordersRes.ok) {
          const data = await ordersRes.json()
          setRecentOrders(data.orders)
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  const getStatusConfig = (status: string, paymentStatus: string) => {
    const configs: Record<string, { label: string; color: string; icon: any }> = {
      PENDING: { label: 'Menunggu Pembayaran', color: 'bg-yellow-100 text-yellow-800', icon: AlertCircle },
      CONFIRMED: { label: 'Dikonfirmasi', color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
      PROCESSING: { label: 'Diproses', color: 'bg-purple-100 text-purple-800', icon: Package },
      SHIPPED: { label: 'Dikirim', color: 'bg-indigo-100 text-indigo-800', icon: Truck },
      DELIVERED: { label: 'Terkirim', color: 'bg-green-100 text-green-800', icon: CheckCircle },
      CANCELLED: { label: 'Dibatalkan', color: 'bg-red-100 text-red-800', icon: XCircle },
      RETURNED: { label: 'Diretur', color: 'bg-gray-100 text-gray-800', icon: XCircle },
    }
    return configs[status] || { label: status, color: 'bg-gray-100 text-gray-800', icon: CheckCircle }
  }

  const statCards = [
    { name: 'Total Pesanan', value: stats.totalOrders, icon: Package, href: '/account/orders', color: 'bg-blue-500' },
    { name: 'Menunggu', value: stats.pendingOrders, icon: Calendar, href: '/account/orders?status=PENDING', color: 'bg-yellow-500' },
    { name: 'Wishlist', value: stats.wishlistCount, icon: Heart, href: '/wishlist', color: 'bg-pink-500' },
    { name: 'Alamat Tersimpan', value: stats.savedAddresses, icon: MapPin, href: '/account/addresses', color: 'bg-green-500' },
  ]

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Selamat Datang Kembali!</h1>
        <p className="text-gray-500 mt-1">Kelola pesanan, alamat, dan preferensi Anda di satu tempat</p>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <Link key={stat.name} href={stat.href} className="block">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">{stat.name}</p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                    </div>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                      <Icon className="h-6 w-6 text-white" aria-hidden="true" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm text-primary">
                    Lihat detail <ArrowRight className="h-4 w-4 ml-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Recent Orders */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Pesanan Terbaru</h2>
          <p className="text-sm text-gray-500">5 pesanan terakhir Anda</p>
        </div>
        <Link href="/account/orders">
          <Button variant="ghost" size="sm" className="gap-1">
            Lihat Semua <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary mb-3" />
            <p className="text-gray-500">Memuat pesanan...</p>
          </CardContent>
        </Card>
      ) : recentOrders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Package className="mx-auto h-16 w-16 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">Belum ada pesanan</h3>
            <p className="text-gray-500 mb-4">Mulai belanja dan pesanan Anda akan muncul di sini</p>
            <Button asChild>
              <Link href="/products">Mulai Belanja</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-200">
              {recentOrders.map((order) => {
                const statusConfig = getStatusConfig(order.status, order.paymentStatus)
                const StatusIcon = statusConfig.icon
                return (
                  <Link
                    key={order.id}
                    href={`/account/orders/${order.orderNumber}`}
                    className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="relative w-16 h-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                      <img
                        src={order.items[0]?.image || '/placeholder-product.jpg'}
                        alt=""
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      {order.items.length > 1 && (
                        <span className="absolute bottom-0 right-0 bg-gray-900 text-white text-xs px-1.5 py-0.5">
                          +{order.items.length - 1}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-gray-900 truncate">{order.orderNumber}</p>
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}>
                          <StatusIcon className="h-3 w-3 mr-1" aria-hidden="true" />
                          {statusConfig.label}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{order.items.length} item{order.items.length !== 1 ? 's' : ''} • {formatCurrency(order.total)}</p>
                      <p className="text-xs text-gray-400 mt-1">{formatDate(order.createdAt)}</p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
                  </Link>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Aksi Cepat</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/products" className="block">
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 rounded-xl bg-primary-100 flex items-center justify-center mx-auto mb-3">
                  <Package className="h-7 w-7 text-primary-600" />
                </div>
                <h3 className="font-medium text-gray-900">Belanja Produk</h3>
                <p className="text-sm text-gray-500 mt-1">Jelajahi katalog produk kami</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/wishlist" className="block">
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 rounded-xl bg-pink-100 flex items-center justify-center mx-auto mb-3">
                  <Heart className="h-7 w-7 text-pink-600" />
                </div>
                <h3 className="font-medium text-gray-900">Wishlist Saya</h3>
                <p className="text-sm text-gray-500 mt-1">Lihat produk favorit Anda</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/account/addresses" className="block">
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 rounded-xl bg-green-100 flex items-center justify-center mx-auto mb-3">
                  <MapPin className="h-7 w-7 text-green-600" />
                </div>
                <h3 className="font-medium text-gray-900">Kelola Alamat</h3>
                <p className="text-sm text-gray-500 mt-1">Tambah atau edit alamat pengiriman</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/account/settings" className="block">
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 rounded-xl bg-purple-100 flex items-center justify-center mx-auto mb-3">
                  <CreditCard className="h-7 w-7 text-purple-600" />
                </div>
                <h3 className="font-medium text-gray-900">Pengaturan Akun</h3>
                <p className="text-sm text-gray-500 mt-1">Ubah profil, kata sandi, notifikasi</p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  )
}