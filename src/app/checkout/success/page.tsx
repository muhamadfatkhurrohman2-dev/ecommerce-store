'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle, Package, CreditCard, Truck, Mail, Clock, Loader2, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatDate } from '@/lib/utils'

interface OrderDetail {
  orderNumber: string
  status: string
  paymentStatus: string
  subtotal: number
  discountAmount: number
  shippingCost: number
  paymentFee: number
  total: number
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
  items: Array<{
    id: string
    name: string
    slug: string
    price: number
    quantity: number
    variantName: string | null
    image: string
  }>
  createdAt: string
  estimatedDelivery: string | null
}

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams()
  const orderNumber = searchParams.get('order')
  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!orderNumber) {
      setError('Nomor pesanan tidak ditemukan')
      setIsLoading(false)
      return
    }

    const fetchOrder = async () => {
      try {
        const response = await fetch(`/api/orders/${orderNumber}`)
        if (!response.ok) {
          throw new Error('Pesanan tidak ditemukan')
        }
        const data = await response.json()
        setOrder(data.order)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    fetchOrder()
  }, [orderNumber])

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { label: string; color: string; icon: any }> = {
      PENDING: { label: 'Menunggu Pembayaran', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      CONFIRMED: { label: 'Dikonfirmasi', color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
      PROCESSING: { label: 'Diproses', color: 'bg-purple-100 text-purple-800', icon: Package },
      SHIPPED: { label: 'Dikirim', color: 'bg-indigo-100 text-indigo-800', icon: Truck },
      DELIVERED: { label: 'Terkirim', color: 'bg-green-100 text-green-800', icon: CheckCircle },
      CANCELLED: { label: 'Dibatalkan', color: 'bg-red-100 text-red-800', icon: CheckCircle },
      RETURNED: { label: 'Diretur', color: 'bg-gray-100 text-gray-800', icon: CheckCircle },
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary mb-4" />
          <p className="text-gray-600">Memuat detail pesanan...</p>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <CheckCircle className="mx-auto h-20 w-20 text-gray-300 mb-6" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Pesanan Tidak Ditemukan</h1>
          <p className="text-gray-500 mb-6">{error || 'Nomor pesanan tidak valid'}</p>
          <div className="flex gap-3 justify-center">
            <Button asChild>
              <Link href="/">Kembali ke Beranda</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/account/orders">Lihat Riwayat Pesanan</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const statusConfig = getStatusConfig(order.status)
  const paymentConfig = getPaymentStatusConfig(order.paymentStatus)
  const StatusIcon = statusConfig.icon

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="container max-w-4xl">
        {/* Success Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-6">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Pesanan Berhasil Dibuat!</h1>
          <p className="text-gray-600 text-lg">Terima kasih telah berbelanja di TokoKita</p>
        </div>

        {/* Order Info Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="py-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Mail className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium text-gray-500">Nomor Pesanan</span>
              </div>
              <p className="text-xl font-bold text-gray-900 font-mono">{order.orderNumber}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <StatusIcon className="h-5 w-5" style={{ color: statusConfig.color.split(' ')[1] }} />
                <span className="text-sm font-medium text-gray-500">Status Pesanan</span>
              </div>
              <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${statusConfig.color}`}>
                {statusConfig.label}
              </span>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <CreditCard className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium text-gray-500">Status Pembayaran</span>
              </div>
              <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${paymentConfig.color}`}>
                {paymentConfig.label}
              </span>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Detail Pesanan ({order.items.length} item{order.items.length !== 1 ? 's' : ''})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex gap-4 p-4 bg-gray-50 rounded-lg">
                      <Link href={`/products/${item.slug}`} className="relative w-20 h-20 flex-shrink-0 overflow-hidden rounded-lg" aria-label={item.name}>
                        <img src={item.image} alt="" className="w-full h-full object-cover" loading="lazy" />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link href={`/products/${item.slug}`} className="font-medium text-gray-900 hover:text-primary transition-colors line-clamp-1 block mb-1">
                          {item.name}
                        </Link>
                        {item.variantName && <p className="text-sm text-gray-500">{item.variantName}</p>}
                        <div className="flex items-center gap-4 mt-2">
                          <span className="font-semibold text-gray-900">{formatCurrency(item.price)}</span>
                          <span className="text-gray-500">x {item.quantity}</span>
                          <span className="font-medium text-primary ml-auto">{formatCurrency(item.price * item.quantity)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent            </Card>

            {/* Shipping Address */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  Alamat Pengiriman
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <Truck className="h-5 w-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{order.shippingAddress.recipientName}</p>
                    <p className="text-gray-600">{order.shippingAddress.phone}</p>
                    <p className="text-gray-600 mt-1 whitespace-pre-wrap">
                      {order.shippingAddress.detail}
                      <br />
                      {order.shippingAddress.village}, {order.shippingAddress.district}
                      <br />
                      {order.shippingAddress.city}, {order.shippingAddress.province} {order.shippingAddress.postalCode}
                    </p>
                  </div>
                </div>
              </CardContent            </Card>

            {/* Shipping & Payment Info */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="h-5 w-5" />
                    Metode Pengiriman
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-medium text-gray-900">{order.shippingMethod}</p>
                  <p className="text-sm text-gray-500 mt-1">Biaya: {order.shippingCost === 0 ? 'Gratis' : formatCurrency(order.shippingCost)}</p>
                  {order.estimatedDelivery && (
                    <p className="text-sm text-gray-500 mt-2 flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      Estimasi tiba: {formatDate(order.estimatedDelivery)}
                    </p>
                  )}
                </CardContent              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Metode Pembayaran
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-medium text-gray-900">{order.paymentMethod}</p>
                  <p className="text-sm text-gray-500 mt-1">Biaya admin: {order.paymentFee === 0 ? 'Gratis' : formatCurrency(order.paymentFee)}</p>
                  {order.paymentStatus === 'PENDING' && (
                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800 flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        Silakan selesaikan pembayaran dalam 1x24 jam
                      </p>
                    </div>
                  )}
                </CardContent              </Card>
            </div>

            {order.notes && (
              <Card>
                <CardHeader>
                  <CardTitle>Catatan Pesanan</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 whitespace-pre-wrap">{order.notes}</p>
                </CardContent              </Card>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Ringkasan Biaya</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium text-gray-900">{formatCurrency(order.subtotal)}</span>
                  </div>
                  {order.discountAmount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Diskon</span>
                      <span className="font-medium">-{formatCurrency(order.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ongkir</span>
                    <span className="font-medium text-gray-900">{order.shippingCost === 0 ? 'Gratis' : formatCurrency(order.shippingCost)}</span>
                  </div>
                  {order.paymentFee > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Biaya Admin</span>
                      <span className="font-medium text-gray-900">{formatCurrency(order.paymentFee)}</span>
                    </div>
                  )}
                </div>
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </CardContent            </Card>

            <div className="mt-6 space-y-3">
              <Button asChild className="w-full" size="lg">
                <Link href={`/account/orders/${order.orderNumber}`}>
                  Lihat Detail Pesanan
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href="/products">
                  Lanjutkan Belanja
                </Link>
              </Button>
            </div>

            <div className="mt-6 p-4 bg-gray-50 rounded-lg text-sm text-gray-600 space-y-2">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Konfirmasi pesanan telah dikirim ke <strong>{order.contactEmail}</strong>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Pesanan dibuat pada {formatDate(order.createdAt)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}