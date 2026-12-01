'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Package, Truck, CreditCard, Mail, Calendar, Clock, AlertCircle, CheckCircle, XCircle, ArrowLeft, Copy, Download, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatDate } from '@/lib/utils'

interface OrderDetail {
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

export default function AccountOrderDetailPage() {
  const params = useParams()
  const orderNumber = params.orderNumber as string
  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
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
    const configs: Record<string, { label: string; color: string; icon: any; step: number }> = {
      PENDING: { label: 'Menunggu Pembayaran', color: 'bg-yellow-100 text-yellow-800', icon: AlertCircle, step: 1 },
      CONFIRMED: { label: 'Dikonfirmasi', color: 'bg-blue-100 text-blue-800', icon: CheckCircle, step: 2 },
      PROCESSING: { label: 'Diproses', color: 'bg-purple-100 text-purple-800', icon: Package, step: 3 },
      SHIPPED: { label: 'Dikirim', color: 'bg-indigo-100 text-indigo-800', icon: Truck, step: 4 },
      DELIVERED: { label: 'Terkirim', color: 'bg-green-100 text-green-800', icon: CheckCircle, step: 5 },
      CANCELLED: { label: 'Dibatalkan', color: 'bg-red-100 text-red-800', icon: XCircle, step: 0 },
      RETURNED: { label: 'Diretur', color: 'bg-gray-100 text-gray-800', icon: XCircle, step: 0 },
    }
    return configs[status] || { label: status, color: 'bg-gray-100 text-gray-800', icon: CheckCircle, step: 0 }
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

  const statusSteps = [
    { key: 'PENDING', label: 'Menunggu Bayar', icon: Calendar },
    { key: 'CONFIRMED', label: 'Dikonfirmasi', icon: CheckCircle },
    { key: 'PROCESSING', label: 'Diproses', icon: Package },
    { key: 'SHIPPED', label: 'Dikirim', icon: Truck },
    { key: 'DELIVERED', label: 'Terkirim', icon: CheckCircle },
  ]

  const currentStep = getStatusConfig(order?.status || '').step

  const copyOrderNumber = () => {
    navigator.clipboard.writeText(orderNumber)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin text-primary rounded-full border-4 border-primary-100 border-t-transparent mb-4" />
          <p className="text-gray-600">Memuat detail pesanan...</p>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <Package className="mx-auto h-20 w-20 text-gray-300 mb-6" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Pesanan Tidak Ditemukan</h1>
          <p className="text-gray-500 mb-6">{error || 'Nomor pesanan tidak valid'}</p>
          <div className="flex gap-3 justify-center">
            <Button asChild>
              <Link href="/account/orders">Kembali ke Daftar Pesanan</Link>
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
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="container max-w-4xl">
        {/* Back Button */}
        <Button variant="ghost" size="sm" asChild className="mb-6">
          <Link href="/account/orders">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Kembali ke Pesanan
          </Link>
        </Button>

        {/* Order Header */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                    <Package className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-gray-900">Detail Pesanan</h1>
                    <p className="text-sm text-gray-500">{order.orderNumber}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4 border-l border-gray-200 pl-4">
                  <Button variant="ghost" size="sm" onClick={copyOrderNumber} className="gap-1">
                    {copied ? (
                      <>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Salin
                      </>
                    )}
                  </Button>
                </div>
              </div>
              <div className="flex items-center gap-4 flex-wrap">
                <span className={`inline-flex px-3 py-1.5 rounded-full text-sm font-medium ${statusConfig.color}`}>
                  <StatusIcon className="h-4 w-4 mr-1" aria-hidden="true" />
                  {statusConfig.label}
                </span>
                <span className={`inline-flex px-3 py-1.5 rounded-full text-sm font-medium ${paymentConfig.color}`}>
                  {paymentConfig.label}
                </span>
              </div>
            </div>

            {/* Status Timeline */}
            <div className="mt-6">
              <div className="relative">
                <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />
                <div className="flex items-start">
                  {statusSteps.map((step, index) => {
                    const isCompleted = index + 1 < currentStep
                    const isCurrent = index + 1 === currentStep
                    const isCancelled = order.status === 'CANCELLED' || order.status === 'RETURNED'
                    const stepCompleted = isCancelled ? false : (isCompleted || isCurrent)

                    return (
                      <div key={step.key} className="relative flex flex-col items-center flex-1">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all ${
                          stepCompleted ? 'bg-primary text-white' : 'bg-gray-100 text-gray-400'
                        } ${isCurrent && !isCancelled ? 'ring-4 ring-primary-100' : ''}`}>
                          <step.icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <p className={`text-xs text-center mt-2 font-medium ${stepCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                          {step.label}
                        </p>
                        {index < statusSteps.length - 1 && (
                          <div className={`absolute left-[calc(50%+5px)] top-10 w-full h-0.5 ${isCompleted ? 'bg-primary' : 'bg-gray-200'}`} />
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Order Items & Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Item Pesanan ({order.items.length} item{order.items.length !== 1 ? 's' : ''})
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
                        {Object.keys(item.variantAttributes).length > 0 && (
                          <p className="text-xs text-gray-400 mt-1">
                            {Object.entries(item.variantAttributes).map(([k, v]) => `${k}: ${v}`).join(', ')}
                          </p>
                        )}
                        <div className="flex items-center gap-4 mt-2">
                          <span className="font-semibold text-gray-900">{formatCurrency(item.price)}</span>
                          <span className="text-gray-500">x {item.quantity}</span>
                          <span className="font-medium text-primary ml-auto">{formatCurrency(item.price * item.quantity)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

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
              </CardContent>
            </Card>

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
                  {order.shipment && order.shipment.trackingNumber && (
                    <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-800 flex items-center gap-1">
                        <Truck className="h-3.5 w-3.5" />
                        Nomor Resi: <span className="font-mono font-medium">{order.shipment.trackingNumber}</span>
                      </p>
                      <p className="text-xs text-blue-600 mt-1">Kurir: {order.shipment.courier} - {order.shipment.service}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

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
                  {order.paymentStatus === 'PENDING' && order.payments[0]?.midtransRedirectUrl && (
                    <Button asChild className="mt-4 w-full" size="sm">
                      <a href={order.payments[0].midtransRedirectUrl} target="_blank" rel="noopener noreferrer">
                        Bayar Sekarang
                      </a>
                    </Button>
                  )}
                  {order.paymentStatus === 'PENDING' && !order.payments[0]?.midtransRedirectUrl && (
                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800 flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        Silakan selesaikan pembayaran dalam 1x24 jam
                      </p>
                    </div>
                  )}
                  {order.paymentStatus === 'PAID' && (
                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm text-green-800 flex items-center gap-1">
                        <CheckCircle className="h-3.5 w-3.5" />
                        Pembayaran dikonfirmasi pada {order.payments[0]?.paidAt ? formatDate(order.payments[0].paidAt) : ''}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {order.notes && (
              <Card>
                <CardHeader>
                  <CardTitle>Catatan Pesanan</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 whitespace-pre-wrap">{order.notes}</p>
                </CardContent>
              </Card>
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
                    <span className="text-gray-600">Subtotal ({order.items.length} item{order.items.length !== 1 ? 's' : ''})</span>
                    <span className="font-medium text-gray-900">{formatCurrency(order.subtotal)}</span>
                  </div>
                  {order.discountAmount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Diskon{order.coupon ? ` (${order.coupon.code})` : ''}</span>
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
              </CardContent>
            </Card>

            <div className="mt-6 space-y-3">
              <Button asChild className="w-full" size="lg" variant="outline">
                <Link href="/products">
                  Lanjutkan Belanja
                </Link>
              </Button>
            </div>

            <div className="mt-6 p-4 bg-gray-50 rounded-lg text-sm text-gray-600 space-y-2">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Konfirmasi dikirim ke <strong>{order.contactEmail}</strong>
              </p>
              <p className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Pesanan dibuat: {formatDate(order.createdAt)}
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Diperbarui: {formatDate(order.updatedAt)}
              </p>
            </div>

            {order.status === 'DELIVERED' && (
              <Button asChild variant="outline" className="w-full mt-4">
                <Link href={`/products/${order.items[0]?.slug}#reviews`}>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Beri Ulasan
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}