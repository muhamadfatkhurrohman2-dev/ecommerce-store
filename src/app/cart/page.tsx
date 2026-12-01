'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ShoppingBag, Trash2, Plus, Minus, Heart, ArrowLeft, Gift, Percent, Loader2, X, CheckCircle, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn, formatCurrency } from '@/lib/utils'
import { useCartStore } from '@/lib/store'
import { toast } from '@/hooks/use-toast'

interface Coupon {
  code: string
  discountType: 'percentage' | 'fixed'
  discountValue: number
  minOrderAmount: number
  maxDiscount: number | null
  validFrom: string
  validUntil: string
}

export default function CartPage() {
  const router = useRouter()
  const { items, subtotal, totalItems, updateQuantity, removeItem, clearCart, applyCoupon: applyCouponStore, coupon, shipping, setShipping } = useCartStore()

  const [couponCode, setCouponCode] = useState('')
  const [applyingCoupon, setApplyingCoupon] = useState(false)
  const [couponError, setCouponError] = useState('')
  const [couponSuccess, setCouponSuccess] = useState('')
  const [selectedShipping, setSelectedShipping] = useState(shipping)
  const [isCheckingOut, setIsCheckingOut] = useState(false)

  // Calculate totals
  const discountAmount = coupon ? (coupon.discountType === 'percentage'
    ? Math.min((subtotal * coupon.discountValue) / 100, coupon.maxDiscount || subtotal)
    : Math.min(coupon.discountValue, subtotal)
  ) : 0

  const shippingCost = selectedShipping.cost
  const total = Math.max(0, subtotal - discountAmount + shippingCost)
  const freeShippingThreshold = 50000
  const freeShippingProgress = Math.min(100, (subtotal / freeShippingThreshold) * 100)

  const handleUpdateQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      removeItem(itemId)
      return
    }
    const item = items.find(i => i.id === itemId)
    if (item && newQuantity > item.stock) {
      toast({ title: 'Stok tidak mencukupi', description: `Stok tersedia: ${item.stock}`, variant: 'destructive' })
      return
    }
    updateQuantity(itemId, newQuantity)
  }

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return

    setApplyingCoupon(true)
    setCouponError('')
    setCouponSuccess('')

    try {
      const response = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode.trim().toUpperCase(), subtotal }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Kode kupon tidak valid')
      }

      applyCouponStore(data.coupon)
      setCouponSuccess('Kupon berhasil diterapkan!')
      setCouponCode('')
    } catch (error: any) {
      setCouponError(error.message)
    } finally {
      setApplyingCoupon(false)
    }
  }

  const handleRemoveCoupon = () => {
    applyCouponStore(null)
    setCouponSuccess('')
  }

  const handleShippingChange = (shippingOption: typeof selectedShipping) => {
    setSelectedShipping(shippingOption)
    setShipping(shippingOption)
  }

  const handleCheckout = async () => {
    if (items.length === 0) return

    setIsCheckingOut(true)
    try {
      // Redirect to checkout page with cart data
      router.push('/checkout')
    } catch {
      toast({ title: 'Gagal', description: 'Terjadi kesalahan, silakan coba lagi', variant: 'destructive' })
    } finally {
      setIsCheckingOut(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-gray-50">
        <div className="text-center px-4">
          <ShoppingBag className="mx-auto h-20 w-20 text-gray-300 mb-6" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Keranjang Kosong</h1>
          <p className="text-gray-500 mb-8">Belum ada produk di keranjang Anda</p>
          <Button asChild size="lg">
            <Link href="/products">
              <ArrowLeft className="h-5 w-5 mr-2" />
              Mulai Belanja
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Keranjang Belanja</h1>
          <span className="text-sm text-gray-500">{totalItems} item{totalItems !== 1 ? 's' : ''}</span>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-7">
            <Card className="overflow-hidden">
              <div className="divide-y divide-gray-200">
                {items.map((item) => (
                  <CartItem
                    key={item.id}
                    item={item}
                    onUpdateQuantity={handleUpdateQuantity}
                    onRemove={removeItem}
                  />
                ))}
              </div>
            </Card>

            {/* Coupon & Shipping */}
            <div className="mt-6 grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Percent className="h-5 w-5" />
                    Kode Kupon
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {coupon ? (
                    <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div>
                        <p className="font-medium text-green-800">{coupon.code}</p>
                        <p className="text-sm text-green-600">
                          {coupon.discountType === 'percentage'
                            ? `Diskon ${coupon.discountValue}%`
                            : `Potongan ${formatCurrency(coupon.discountValue)}`
                          }
                          {coupon.maxDiscount && coupon.discountType === 'percentage' && ` (max ${formatCurrency(coupon.maxDiscount)})`}
                        </p>
                      </div>
                      <Button variant="ghost" size="icon" onClick={handleRemoveCoupon} aria-label="Hapus kupon">
                        <X className="h-4 w-4 text-green-600" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Input
                        value={couponCode}
                        onChange={(e) => { setCouponCode(e.target.value); setCouponError('') }}
                        placeholder="Masukkan kode kupon"
                        className="flex-1"
                        disabled={applyingCoupon}
                        onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                      />
                      <Button onClick={handleApplyCoupon} disabled={applyingCoupon} className="whitespace-nowrap">
                        {applyingCoupon ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Terapkan'}
                      </Button>
                    </div>
                  )}
                  {couponError && <p className="text-sm text-red-600 flex items-center gap-1"><AlertCircle className="h-4 w-4" />{couponError}</p>}
                  {couponSuccess && <p className="text-sm text-green-600 flex items-center gap-1"><CheckCircle className="h-4 w-4" />{couponSuccess}</p>}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Gift className="h-5 w-5" />
                    Pengiriman
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { id: 'regular', name: 'Reguler', cost: 15000, estimated: '3-5 hari kerja', freeThreshold: 50000 },
                    { id: 'express', name: 'Express', cost: 25000, estimated: '1-2 hari kerja', freeThreshold: 100000 },
                    { id: 'instant', name: 'Instant (Same Day)', cost: 45000, estimated: 'Hari ini (order < 12:00)', freeThreshold: 200000 },
                  ].map((option) => (
                    <label key={option.id} className={cn(
                      'flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors',
                      selectedShipping.id === option.id
                        ? 'border-primary bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}>
                      <input
                        type="radio"
                        name="shipping"
                        value={option.id}
                        checked={selectedShipping.id === option.id}
                        onChange={() => handleShippingChange(option)}
                        className="mt-1 h-4 w-4 text-primary focus:ring-primary"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-gray-900">{option.name}</p>
                          <span className={cn('font-semibold', option.cost === 0 ? 'text-green-600' : 'text-gray-900')}>
                            {option.cost === 0 ? 'Gratis' : formatCurrency(option.cost)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">Estimasi: {option.estimated}</p>
                        {subtotal < option.freeThreshold && option.cost > 0 && (
                          <p className="text-xs text-primary-600 mt-1">
                            Belanja {formatCurrency(option.freeThreshold - subtotal)} lagi untuk gratis ongkir {option.name.toLowerCase()}
                          </p>
                        )}
                      </div>
                    </label>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Continue Shopping */}
            <div className="mt-6 text-center">
              <Button asChild variant="ghost">
                <Link href="/products">
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Lanjutkan Belanja
                </Link>
              </Button>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-5">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="text-lg">Ringkasan Pesanan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal ({totalItems} item{totalItems !== 1 ? 's' : ''})</span>
                    <span className="font-medium text-gray-900">{formatCurrency(subtotal)}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Diskon Kupon {coupon?.code ? `(${coupon.code})` : ''}</span>
                      <span className="font-medium">-{formatCurrency(discountAmount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Biaya Pengiriman</span>
                    <span className="font-medium text-gray-900">
                      {shippingCost === 0 ? <span className="text-green-600">Gratis</span> : formatCurrency(shippingCost)}
                    </span>
                  </div>

                  {subtotal < freeShippingThreshold && shippingCost > 0 && (
                    <div className="pt-2 border-t border-gray-200">
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all duration-500"
                          style={{ width: `${freeShippingProgress}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1 text-center">
                        Belanja {formatCurrency(freeShippingThreshold - subtotal)} lagi untuk GRATIS ONGKIR Reguler
                      </p>
                    </div>
                  )}
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>{formatCurrency(total)}</span>
                  </div>
                  <p className="text-xs text-gray-500 text-center mt-2">Termasuk pajak & biaya layanan</p>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleCheckout}
                  disabled={isCheckingOut}
                >
                  {isCheckingOut ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                      Memproses...
                    </>
                  ) : (
                    'Lanjut ke Pembayaran'
                  )}
                </Button>

                <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Shield className="h-3 w-3" />Pembayaran Aman</span>
                  <span className="flex items-center gap-1"><RotateCcw className="h-3 w-3" />Retur Mudah</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

function CartItem({
  item,
  onUpdateQuantity,
  onRemove
}: {
  item: any
  onUpdateQuantity: (id: string, qty: number) => void
  onRemove: (id: string) => void
}) {
  const discount = item.compareAtPrice
    ? Math.round(((item.compareAtPrice - item.price) / item.compareAtPrice) * 100)
    : 0

  return (
    <div className="p-4 flex gap-4" role="listitem">
      <Link href={`/products/${item.slug}`} className="relative w-24 h-24 flex-shrink-0 overflow-hidden rounded-lg bg-gray-50" aria-label={item.name}>
        <img src={item.image} alt="" className="w-full h-full object-cover" loading="lazy" />
        {discount > 0 && (
          <span className="absolute top-1 left-1 px-1 py-0.5 text-[10px] font-semibold text-white rounded bg-destructive">
            -{discount}%
          </span>
        )}
      </Link>

      <div className="flex-1 flex flex-col justify-between min-w-0">
        <div>
          <Link href={`/products/${item.slug}`} className="font-medium text-gray-900 hover:text-primary transition-colors line-clamp-1 block mb-1">
            {item.name}
          </Link>
          {item.variantName && (
            <p className="text-sm text-gray-500">{item.variantName}</p>
          )}
          {item.variantAttributes && Object.keys(item.variantAttributes).length > 0 && (
            <p className="text-sm text-gray-400 mt-1">
              {Object.entries(item.variantAttributes).map(([k, v]) => `${k}: ${v}`).join(', ')}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-3">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-gray-900">{formatCurrency(item.price)}</span>
            {item.compareAtPrice && (
              <span className="text-sm text-gray-400 line-through">{formatCurrency(item.compareAtPrice)}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
              <button
                onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                disabled={item.quantity <= 1}
                className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Kurangi"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center border-x border-gray-300">{item.quantity}</span>
              <button
                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                disabled={item.quantity >= item.stock}
                className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Tambah"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => onRemove(item.id)}
              className="text-gray-400 hover:text-red-500"
              aria-label="Hapus dari keranjang"
            >
              <Trash2 className="h-5 w-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-red-500"
              aria-label="Pindahkan ke wishlist"
            >
              <Heart className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

import { formatCurrency } from '@/lib/utils'