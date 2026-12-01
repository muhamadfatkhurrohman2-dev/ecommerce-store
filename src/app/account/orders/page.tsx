'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Package, Truck, CheckCircle, XCircle, AlertCircle, Calendar, Loader2, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatDate } from '@/lib/utils'

interface Order {
  id: string
  orderNumber: string
  status: string
  paymentStatus: string
  subtotal: number
  discountAmount: number
  shippingCost: number
  paymentFee: number
  total: number
  currency: string
  shippingAddress: {
    recipientName: string
    phone: string
    detail: string
    village: string
    district: string
    city: string
    province: string
    postalCode: string
  }
  contactEmail: string
  shippingMethod: string
  paymentMethod: string
  notes: string | null
  coupon: { code: string; discountType: string; discountValue: number } | null
  items: Array<{
    id: string
    name: string
    slug: string
    price: number
    compareAtPrice: number | null
    quantity: number
    variantName: string | null
    variantAttributes: Record<string, string>
    image: string
  }>
  payments: Array<{
    id: string
    method: string
    amount: number
    status: string
    paidAt: string | null
    transactionId: string | null
    midtransToken: string | null
    midtransRedirectUrl: string | null
  }>
  shipment: {
    id: string
    courier: string
    service: string
    trackingNumber: string | null
    status: string
    shippedAt: string | null
    deliveredAt: string | null
    shippingCost: number
    notes: string | null
  } | null
  createdAt: string
  updatedAt: string
  estimatedDelivery: string | null
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export default function AccountOrdersPage() {
  const searchParams = useSearchParams()
  const [orders, setOrders] = useState<Order[]>([])
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [activeTab, setActiveTab] = useState(searchParams.get('status') || 'all')

  const statusTabs = [
    { value: 'all', label: 'Semua' },
    { value: 'PENDING', label: 'Menunggu' },
    { value: 'CONFIRMED', label: 'Dikonfirmasi' },
    { value: 'PROCESSING', label: 'Diproses' },
    { value: 'SHIPPED', label: 'Dikirim' },
    { value: 'DELIVERED', label: 'Terkirim' },
    { value: 'CANCELLED', label: 'Dibatalkan' },
  ]

  const fetchOrders = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', pagination.page.toString())
      params.set('limit', pagination.limit.toString())
      if (activeTab !== 'all') {
        params.set('status', activeTab)
      }

      const response = await fetch(`/api/account/orders?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setOrders(data.orders)
        setPagination(data.pagination)
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [activeTab, pagination.page])

  const getStatusConfig = (status: string) => {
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

  const getPaymentStatusConfig = (status: string) => {
    const configs: Record<string, { label: string; color: string }> = {
      PENDING: { label: 'Menunggu', color: 'bg-yellow-100 text-yellow-800' },
      PAID: { label: 'Lunas', color: 'bg-green-100 text-green-800' },
      FAILED: { label: 'Gagal', color: 'bg-red-100 text-red-800' },
      REFUNDED: { label: 'Dikembalikan', color: 'bg-blue-100 text-blue-800' },
      PARTIAL: { label: 'Sebagian', color: 'bg-purple-100 text-purple-800' },
    }
    return configs[status] || { label: status, color: 'bg-gray-100 text-gray-800' }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pesanan Saya</h1>
        <p className="text-gray-500 mt-1">Kelola dan lacak status pesanan Anda</p>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-gray-200">
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => {
              setActiveTab(tab.value)
              setPagination(prev => ({ ...prev, page: 1 }))
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.value
                ? 'bg-primary text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary mb-3" />
            <p className="text-gray-500">Memuat pesanan...</p>
          </CardContent>
        </Card>
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Package className="mx-auto h-16 w-16 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              {activeTab === 'all' ? 'Belum ada pesanan' : `Tidak ada pesanan dengan status ${statusTabs.find(t => t.value === activeTab)?.label}`}
            </h3>
            <p className="text-gray-500 mb-4">
              {activeTab === 'all' ? 'Mulai belanja dan pesanan Anda akan muncul di sini' : 'Coba tab lain untuk melihat pesanan dengan status berbeda'}
            </p>
            {activeTab === 'all' && (
              <Button asChild>
                <Link href="/products">Mulai Belanja</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="space-y-4">
            {orders.map((order) => {
              const statusConfig = getStatusConfig(order.status)
              const paymentConfig = getPaymentStatusConfig(order.paymentStatus)
              const StatusIcon = statusConfig.icon

              return (
                <Card key={order.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <Link
                          href={`/account/orders/${order.orderNumber}`}
                          className="relative w-20 h-20 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100"
                          aria-label={`Lihat ${order.items[0]?.name}`}
                        >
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
                        </Link>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link
                              href={`/account/orders/${order.orderNumber}`}
                              className="font-medium text-gray-900 hover:text-primary transition-colors"
                            >
                              {order.orderNumber}
                            </Link>
                            <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}>
                              <StatusIcon className="h-3 w-3 mr-1" aria-hidden="true" />
                              {statusConfig.label}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 mt-1">
                            {order.items.length} item{order.items.length !== 1 ? 's' : ''} • {formatCurrency(order.total)}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {formatDate(order.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="text-right hidden sm:block">
                          <p className="text-sm text-gray-500">Status Bayar</p>
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${paymentConfig.color}`}>
                            {paymentConfig.label}
                          </span>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/account/orders/${order.orderNumber}`}>
                            Detail
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm text-gray-600 px-3">
                Halaman {pagination.page} dari {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page === pagination.totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}