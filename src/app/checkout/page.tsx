'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { CreditCard, Truck, User, Mail, MapPin, Phone, Lock, ArrowRight, Check, AlertCircle, Loader2, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn, formatCurrency } from '@/lib/utils'
import { useCartStore } from '@/lib/store'
import { toast } from '@/hooks/use-toast'

interface Address {
  id: string
  label: string
  recipientName: string
  phone: string
  province: string
  city: string
  district: string
  village: string
  detail: string
  postalCode: string
  isDefault: boolean
}

interface ShippingOption {
  id: string
  name: string
  cost: number
  estimated: string
  courier: string
}

interface PaymentMethod {
  id: string
  name: string
  type: 'bank_transfer' | 'ewallet' | 'cod' | 'credit_card'
  icon: string
  fee: number
  minAmount: number
  maxAmount: number | null
}

const shippingOptions: ShippingOption[] = [
  { id: 'jne_reg', name: 'JNE Reguler', cost: 15000, estimated: '3-5 hari', courier: 'JNE' },
  { id: 'jne_yes', name: 'JNE YES', cost: 25000, estimated: '1-2 hari', courier: 'JNE' },
  { id: 'jnt_reg', name: 'J&T Reguler', cost: 12000, estimated: '3-5 hari', courier: 'J&T' },
  { id: 'jnt_inst', name: 'J&T Instant', cost: 35000, estimated: 'Hari ini', courier: 'J&T' },
  { id: 'sicepat', name: 'SiCepat Reguler', cost: 18000, estimated: '2-3 hari', courier: 'SiCepat' },
]

const paymentMethods: PaymentMethod[] = [
  { id: 'va_bca', name: 'Virtual Account BCA', type: 'bank_transfer', icon: '🏦', fee: 1500, minAmount: 10000, maxAmount: 50000000 },
  { id: 'va_bni', name: 'Virtual Account BNI', type: 'bank_transfer', icon: '🏦', fee: 1500, minAmount: 10000, maxAmount: 50000000 },
  { id: 'va_bri', name: 'Virtual Account BRI', type: 'bank_transfer', icon: '🏦', fee: 1500, minAmount: 10000, maxAmount: 50000000 },
  { id: 'gopay', name: 'GoPay', type: 'ewallet', icon: '💚', fee: 0, minAmount: 1000, maxAmount: 20000000 },
  { id: 'ovo', name: 'OVO', type: 'ewallet', icon: '💜', fee: 0, minAmount: 1000, maxAmount: 20000000 },
  { id: 'dana', name: 'DANA', type: 'ewallet', icon: '💙', fee: 0, minAmount: 1000, maxAmount: 20000000 },
  { id: 'shopeepay', name: 'ShopeePay', type: 'ewallet', icon: '🧡', fee: 0, minAmount: 1000, maxAmount: 10000000 },
  { id: 'cod', name: 'Bayar di Tempat (COD)', type: 'cod', icon: '💵', fee: 2000, minAmount: 10000, maxAmount: 5000000 },
  { id: 'credit_card', name: 'Kartu Kredit/Debit', type: 'credit_card', icon: '💳', fee: 0, minAmount: 10000, maxAmount: 100000000 },
]

const provinces = [
  'DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'Jawa Timur', 'DI Yogyakarta',
  'Banten', 'Bali', 'Sumatera Utara', 'Sumatera Barat', 'Sumatera Selatan',
  'Kalimantan Barat', 'Kalimantan Timur', 'Sulawesi Selatan', 'Lainnya'
]

export default function CheckoutPage() {
  const router = useRouter()
  const { items, subtotal, totalItems, coupon, shipping, clearCart } = useCartStore()

  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    // Shipping address
    recipientName: '',
    phone: '',
    province: '',
    city: '',
    district: '',
    village: '',
    detail: '',
    postalCode: '',
    // Contact
    email: '',
    // Notes
    notes: '',
    // Save address
    saveAddress: false,
    // Shipping & Payment
    shippingId: shipping.id,
    paymentId: paymentMethods[0].id,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([])
  const [showAddressModal, setShowAddressModal] = useState(false)
  const [editingAddress, setEditingAddress] = useState<Address | null>(null)

  // Calculate totals
  const discountAmount = coupon ? (coupon.discountType === 'percentage'
    ? Math.min((subtotal * coupon.discountValue) / 100, coupon.maxDiscount || subtotal)
    : Math.min(coupon.discountValue, subtotal)
  ) : 0

  const selectedShipping = shippingOptions.find(s => s.id === formData.shippingId) || shippingOptions[0]
  const selectedPayment = paymentMethods.find(p => p.id === formData.paymentId) || paymentMethods[0]
  const shippingCost = selectedShipping.cost
  const paymentFee = selectedPayment.fee
  const total = Math.max(0, subtotal - discountAmount + shippingCost + paymentFee)

  // Load saved addresses
  useEffect(() => {
    const stored = localStorage.getItem('savedAddresses')
    if (stored) {
      try {
        setSavedAddresses(JSON.parse(stored))
      } catch {}
    }
  }, [])

  const validateStep = (stepNum: number): boolean => {
    const newErrors: Record<string, string> = {}

    if (stepNum >= 1) {
      if (!formData.recipientName.trim()) newErrors.recipientName = 'Nama penerima wajib diisi'
      if (!formData.phone.trim()) newErrors.phone = 'Nomor telepon wajib diisi'
      if (!/^08\d{8,11}$/.test(formData.phone.replace(/\D/g, ''))) newErrors.phone = 'Format nomor telepon tidak valid'
      if (!formData.province) newErrors.province = 'Provinsi wajib dipilih'
      if (!formData.city.trim()) newErrors.city = 'Kota/Kabupaten wajib diisi'
      if (!formData.district.trim()) newErrors.district = 'Kecamatan wajib diisi'
      if (!formData.village.trim()) newErrors.village = 'Kelurahan wajib diisi'
      if (!formData.detail.trim()) newErrors.detail = 'Alamat lengkap wajib diisi'
      if (!formData.postalCode.trim()) newErrors.postalCode = 'Kode pos wajib diisi'
      if (!/^\d{5}$/.test(formData.postalCode)) newErrors.postalCode = 'Kode pos harus 5 digit'
      if (!formData.email.trim()) newErrors.email = 'Email wajib diisi'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Format email tidak valid'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(prev => prev + 1)
      window.scrollTo(0, 0)
    }
  }

  const handleBack = () => {
    setStep(prev => prev - 1)
    window.scrollTo(0, 0)
  }

  const handleSaveAddress = () => {
    const newAddress: Address = {
      id: Date.now().toString(),
      label: 'Alamat Baru',
      recipientName: formData.recipientName,
      phone: formData.phone,
      province: formData.province,
      city: formData.city,
      district: formData.district,
      village: formData.village,
      detail: formData.detail,
      postalCode: formData.postalCode,
      isDefault: savedAddresses.length === 0,
    }
    const updated = [...savedAddresses, newAddress]
    setSavedAddresses(updated)
    localStorage.setItem('savedAddresses', JSON.stringify(updated))
    setShowAddressModal(false)
    toast({ title: 'Alamat tersimpan', variant: 'success' })
  }

  const handleSelectAddress = (address: Address) => {
    setFormData(prev => ({
      ...prev,
      recipientName: address.recipientName,
      phone: address.phone,
      province: address.province,
      city: address.city,
      district: address.district,
      village: address.village,
      detail: address.detail,
      postalCode: address.postalCode,
    }))
    setShowAddressModal(false)
  }

  const handlePlaceOrder = async () => {
    if (!validateStep(2)) return

    // Validate payment method availability
    if (total < selectedPayment.minAmount) {
      toast({ title: 'Minimum pembayaran', description: `Minimum ${formatCurrency(selectedPayment.minAmount)} untuk ${selectedPayment.name}`, variant: 'destructive' })
      return
    }
    if (selectedPayment.maxAmount && total > selectedPayment.maxAmount) {
      toast({ title: 'Maksimum pembayaran', description: `Maksimum ${formatCurrency(selectedPayment.maxAmount)} untuk ${selectedPayment.name}`, variant: 'destructive' })
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(item => ({
            productId: item.productId,
            variantId: item.variantId,
            name: item.name,
            slug: item.slug,
            price: item.price,
            compareAtPrice: item.compareAtPrice,
            quantity: item.quantity,
            variantName: item.variantName,
            variantAttributes: item.variantAttributes,
          })),
          shippingAddress: {
            recipientName: formData.recipientName,
            phone: formData.phone,
            province: formData.province,
            city: formData.city,
            district: formData.district,
            village: formData.village,
            detail: formData.detail,
            postalCode: formData.postalCode,
          },
          contactEmail: formData.email,
          notes: formData.notes,
          shippingId: formData.shippingId,
          paymentId: formData.paymentId,
          couponCode: coupon?.code,
          subtotal,
          discountAmount,
          shippingCost,
          paymentFee,
          total,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Gagal membuat pesanan')
      }

      // Clear cart
      clearCart()

      // Redirect to success page
      router.push(`/checkout/success?order=${data.orderNumber}`)
    } catch (error: any) {
      toast({ title: 'Gagal memesan', description: error.message, variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-gray-50">
        <div className="text-center px-4">
          <Truck className="mx-auto h-20 w-20 text-gray-300 mb-6" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Keranjang Kosong</h1>
          <p className="text-gray-500 mb-6">Tambahkan produk ke keranjang sebelum checkout</p>
          <Button asChild size="lg">
            <Link href="/products">Mulai Belanja</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container">
        {/* Progress Steps */}
        <div className="hidden md:flex items-center justify-center mb-8 relative">
          <div className="absolute top-7 left-1/2 right-1/2 h-1 bg-gray-200" />
          <div className="absolute top-7 left-1/2 right-auto w-1/2 h-1 bg-primary" style={{ width: `${(step / 3) * 100}%` }} />

          {[1, 2, 3].map((s) => (
            <div key={s} className="relative z-10 flex flex-col items-center">
              <div className={cn(
                'w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold transition-all',
                step > s ? 'bg-primary text-white' : step === s ? 'bg-primary text-white ring-4 ring-primary-200' : 'bg-white text-gray-400 border-2 border-gray-200'
              )}>
                {step > s ? <Check className="h-6 w-6" /> : s}
              </div>
              <span className={cn('mt-2 text-sm font-medium', step >= s ? 'text-gray-900' : 'text-gray-400')}>
                {s === 1 && 'Alamat'}
                {s === 2 && 'Pembayaran'}
                {s === 3 && 'Konfirmasi'}
              </span>
            </div>
          ))}
        </div>

        <div className="md:hidden mb-6 flex items-center justify-between bg-white rounded-lg p-4 border border-gray-200">
          {['Alamat', 'Pembayaran', 'Konfirmasi'].map((label, idx) => (
            <div key={label} className={cn('flex flex-col items-center text-xs', step >= idx + 1 ? 'text-primary' : 'text-gray-400')}>
              <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mb-1',
                step > idx + 1 ? 'bg-primary text-white' : step === idx + 1 ? 'bg-primary text-white' : 'bg-gray-100 text-gray-400'
              )}>
                {step > idx + 1 ? <Check className="h-4 w-4" /> : idx + 1}
              </div>
              {label}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Form Steps */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Shipping Address */}
            {step === 1 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      Alamat Pengiriman
                    </CardTitle>
                    {savedAddresses.length > 0 && (
                      <Button variant="ghost" size="sm" onClick={() => setShowAddressModal(true)}>
                        Pilih Alamat Tersimpan
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="recipientName" className="block text-sm font-medium text-gray-700 mb-1">Nama Penerima *</label>
                      <Input
                        id="recipientName"
                        value={formData.recipientName}
                        onChange={(e) => handleChange('recipientName', e.target.value)}
                        placeholder="Nama lengkap penerima"
                        error={errors.recipientName}
                      />
                    </div>
                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">Nomor Telepon *</label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                        placeholder="08xxxxxxxxxx"
                        error={errors.phone}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="province" className="block text-sm font-medium text-gray-700 mb-1">Provinsi *</label>
                    <select
                      id="province"
                      value={formData.province}
                      onChange={(e) => handleChange('province', e.target.value)}
                      className={cn(
                        'w-full h-10 px-3 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary',
                        errors.province && 'border-red-500'
                      )}
                    >
                      <option value="">Pilih Provinsi</option>
                      {provinces.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                    {errors.province && <p className="mt-1 text-sm text-red-600">{errors.province}</p>}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">Kota/Kabupaten *</label>
                      <Input
                        id="city"
                        value={formData.city}
                        onChange={(e) => handleChange('city', e.target.value)}
                        placeholder="Contoh: Jakarta Selatan"
                        error={errors.city}
                      />
                    </div>
                    <div>
                      <label htmlFor="district" className="block text-sm font-medium text-gray-700 mb-1">Kecamatan *</label>
                      <Input
                        id="district"
                        value={formData.district}
                        onChange={(e) => handleChange('district', e.target.value)}
                        placeholder="Contoh: Pancoran"
                        error={errors.district}
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="village" className="block text-sm font-medium text-gray-700 mb-1">Kelurahan *</label>
                      <Input
                        id="village"
                        value={formData.village}
                        onChange={(e) => handleChange('village', e.target.value)}
                        placeholder="Contoh: Pengadegan"
                        error={errors.village}
                      />
                    </div>
                    <div>
                      <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700 mb-1">Kode Pos *</label>
                      <Input
                        id="postalCode"
                        type="text"
                        value={formData.postalCode}
                        onChange={(e) => handleChange('postalCode', e.target.value)}
                        placeholder="12770"
                        maxLength={5}
                        error={errors.postalCode}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="detail" className="block text-sm font-medium text-gray-700 mb-1">Alamat Lengkap *</label>
                    <textarea
                      id="detail"
                      value={formData.detail}
                      onChange={(e) => handleChange('detail', e.target.value)}
                      placeholder="Nama jalan, nomor rumah, RT/RW, landmark, dll"
                      rows={3}
                      className={cn(
                        'w-full px-3 py-2 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary resize-none',
                        errors.detail && 'border-red-500'
                      )}
                    />
                    {errors.detail && <p className="mt-1 text-sm text-red-600">{errors.detail}</p>}
                  </div>

                  <div className="pt-2 border-t border-gray-200">
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email Konfirmasi *</label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="email@domain.com"
                      error={errors.email}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="saveAddress"
                      checked={formData.saveAddress}
                      onChange={(e) => handleChange('saveAddress', e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <label htmlFor="saveAddress" className="text-sm text-gray-700">Simpan alamat ini untuk pesanan selanjutnya</label>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 2: Shipping & Payment */}
            {step === 2 && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Truck className="h-5 w-5" />
                      Metode Pengiriman
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {shippingOptions.map((option) => (
                      <label key={option.id} className={cn(
                        'flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors',
                        formData.shippingId === option.id
                          ? 'border-primary bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      )}>
                        <input
                          type="radio"
                          name="shipping"
                          value={option.id}
                          checked={formData.shippingId === option.id}
                          onChange={() => handleChange('shippingId', option.id)}
                          className="h-4 w-4 text-primary focus:ring-primary"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-gray-900">{option.name}</p>
                            <span className="font-semibold text-gray-900">{formatCurrency(option.cost)}</span>
                          </div>
                          <p className="text-sm text-gray-500">{option.courier} • Estimasi {option.estimated}</p>
                        </div>
                      </label>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5" />
                      Metode Pembayaran
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {paymentMethods.map((method) => (
                      <label key={method.id} className={cn(
                        'flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors',
                        formData.paymentId === method.id
                          ? 'border-primary bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      )}>
                        <input
                          type="radio"
                          name="payment"
                          value={method.id}
                          checked={formData.paymentId === method.id}
                          onChange={() => handleChange('paymentId', method.id)}
                          className="h-4 w-4 text-primary focus:ring-primary"
                        />
                        <span className="text-2xl" aria-hidden="true">{method.icon}</span>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{method.name}</p>
                          <p className="text-sm text-gray-500">
                            {method.fee > 0 ? `Biaya admin: ${formatCurrency(method.fee)}` : 'Tanpa biaya admin'}
                            {method.maxAmount && ` • Maks ${formatCurrency(method.maxAmount)}`}
                          </p>
                        </div>
                        {method.fee > 0 && <span className="text-sm text-gray-500">+{formatCurrency(method.fee)}</span>}
                      </label>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Catatan Pesanan (Opsional)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => handleChange('notes', e.target.value)}
                      placeholder="Instruksi khusus untuk pengiriman, catatan untuk penjual, dll"
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                  </CardContent                </Card>
              </>
            )}

            {/* Step 3: Review & Confirm */}
            {step === 3 && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      Alamat Pengiriman
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-start gap-3">
                      <MapPin className="h-6 w-6 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-gray-900">{formData.recipientName}</p>
                        <p className="text-gray-600">{formData.phone}</p>
                        <p className="text-gray-600 mt-1 whitespace-pre-wrap">
                          {formData.detail}
                          <br />
                          {formData.village}, {formData.district}, {formData.city}, {formData.province} {formData.postalCode}
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setStep(1)} className="mt-4">
                      <ArrowRight className="h-4 w-4 mr-1" /> Ubah Alamat
                    </Button>
                  </CardContent                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Truck className="h-5 w-5" />
                      Pengiriman & Pembayaran
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">{selectedShipping.name}</span>
                      <span className="font-medium">{formatCurrency(shippingCost)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">{selectedPayment.name}</span>
                      <span className="font-medium">{paymentFee > 0 ? `+${formatCurrency(paymentFee)}` : 'Gratis'}</span>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setStep(2)} className="mt-2">
                      <ArrowRight className="h-4 w-4 mr-1" /> Ubah Metode
                    </Button>
                  </CardContent                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Ringkasan Produk</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 max-h-64 overflow-y-auto">
                    {items.map((item) => (
                      <div key={item.id} className="flex gap-3">
                        <img src={item.image} alt="" className="w-16 h-16 rounded-lg object-cover" loading="lazy" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 line-clamp-1">{item.name}</p>
                          {item.variantName && <p className="text-sm text-gray-500">{item.variantName}</p>}
                          <p className="text-sm text-gray-900">{formatCurrency(item.price)} x {item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </CardContent                </Card>

                <div className="flex items-center gap-2 p-4 bg-primary-50 rounded-lg border border-primary-200">
                  <Lock className="h-5 w-5 text-primary-600 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-primary-800">Pembayaran Aman & Terpercaya</p>
                    <p className="text-sm text-primary-700">Data Anda dienkripsi dan tidak disimpan di server kami</p>
                  </div>
                </div>
              </>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-4 border-t border-gray-200">
              {step > 1 && (
                <Button variant="outline" onClick={handleBack}>
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Kembali
                </Button>
              )}
              <Button
                size="lg"
                onClick={step < 3 ? handleNext : handlePlaceOrder}
                disabled={isLoading}
                className="ml-auto"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    Memproses...
                  </>
                ) : step < 3 ? (
                  <>
                    Lanjutkan
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </>
                ) : (
                  'Buat Pesanan & Bayar'
                )}
              </Button>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-5">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Ringkasan Pesanan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3 border-b border-gray-200 pb-4">
                  {items.slice(0, 3).map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <img src={item.image} alt="" className="w-12 h-12 rounded object-cover" loading="lazy" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 line-clamp-1">{item.name}</p>
                        <p className="text-xs text-gray-500">{formatCurrency(item.price)} x {item.quantity}</p>
                      </div>
                    </div>
                  ))}
                  {items.length > 3 && (
                    <p className="text-sm text-gray-500 text-center">+{items.length - 3} produk lain</p>
                  )}
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal ({totalItems} item{totalItems !== 1 ? 's' : ''})</span>
                    <span className="font-medium text-gray-900">{formatCurrency(subtotal)}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Diskon {coupon?.code ? `(${coupon.code})` : ''}</span>
                      <span className="font-medium">-{formatCurrency(discountAmount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span className="text-gray-600">Ongkir ({selectedShipping.name})</span>
                    <span className="font-medium text-gray-900">{shippingCost === 0 ? 'Gratis' : formatCurrency(shippingCost)}</span>
                  </div>

                  {paymentFee > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Biaya Admin ({selectedPayment.name})</span>
                      <span className="font-medium text-gray-900">{formatCurrency(paymentFee)}</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total Bayar</span>
                    <span>{formatCurrency(total)}</span>
                  </div>
                  <p className="text-xs text-gray-500 text-center mt-2">Termasuk pajak & biaya layanan</p>
                </div>

                <div className="pt-4 border-t border-gray-200 space-y-2 text-xs text-gray-500">
                  <p className="flex items-center gap-1"><Lock className="h-3 w-3" /> Transaksi terenkripsi SSL 256-bit</p>
                  <p className="flex items-center gap-1"><Shield className="h-3 w-3" /> Garansi uang kembali 100%</p>
                  <p className="flex items-center gap-1"><RotateCcw className="h-3 w-3" /> Retur gratis 30 hari</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Saved Address Modal */}
      <Dialog open={showAddressModal} onOpenChange={setShowAddressModal}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Pilih Alamat Tersimpan</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-4">
            {savedAddresses.length > 0 ? (
              savedAddresses.map((address) => (
                <button
                  key={address.id}
                  onClick={() => handleSelectAddress(address)}
                  className="w-full text-left p-3 border border-gray-200 rounded-lg hover:border-primary hover:bg-primary-50 transition-colors"
                >
                  <p className="font-medium text-gray-900">{address.recipientName} - {address.phone}</p>
                  <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">
                    {address.detail}, {address.village}, {address.district}, {address.city}, {address.province} {address.postalCode}
                  </p>
                </button>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <MapPin className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                <p>Belum ada alamat tersimpan</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Shield, RotateCcw } from 'lucide-react'