'use client'

import { useState, useEffect } from 'react'
import { Save, Loader2, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { toast } from '@/hooks/use-toast'

interface Settings {
  store: {
    name: string
    description: string
    email: string
    phone: string
    address: string
    currency: string
    timezone: string
  }
  shipping: {
    freeShippingThreshold: number
    defaultShippingCost: number
    codEnabled: boolean
    pickupEnabled: boolean
  }
  payment: {
    midtransEnabled: boolean
    midtransClientKey: string
    midtransServerKey: string
    stripeEnabled: boolean
    stripePublishableKey: string
    stripeSecretKey: string
  }
  email: {
    smtpHost: string
    smtpPort: number
    smtpUser: string
    smtpPassword: string
    fromEmail: string
    fromName: string
  }
  notifications: {
    orderEmail: boolean
    orderSms: boolean
    lowStockEmail: boolean
    lowStockThreshold: number
  }
  seo: {
    metaTitle: string
    metaDescription: string
    metaKeywords: string
    ogImage: string
  }
}

const initialSettings: Settings = {
  store: {
    name: '',
    description: '',
    email: '',
    phone: '',
    address: '',
    currency: 'IDR',
    timezone: 'Asia/Jakarta',
  },
  shipping: {
    freeShippingThreshold: 500000,
    defaultShippingCost: 15000,
    codEnabled: true,
    pickupEnabled: false,
  },
  payment: {
    midtransEnabled: false,
    midtransClientKey: '',
    midtransServerKey: '',
    stripeEnabled: false,
    stripePublishableKey: '',
    stripeSecretKey: '',
  },
  email: {
    smtpHost: '',
    smtpPort: 587,
    smtpUser: '',
    smtpPassword: '',
    fromEmail: '',
    fromName: '',
  },
  notifications: {
    orderEmail: true,
    orderSms: false,
    lowStockEmail: true,
    lowStockThreshold: 10,
  },
  seo: {
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
    ogImage: '',
  },
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>(initialSettings)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('store')
  const [showMidtransKey, setShowMidtransKey] = useState(false)
  const [showStripeKey, setShowStripeKey] = useState(false)
  const [showSmtpPass, setShowSmtpPass] = useState(false)

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/admin/settings')
      if (response.ok) {
        const data = await response.json()
        setSettings(data)
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSettings()
  }, [])

  const handleChange = (section: keyof Settings, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }))
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })

      if (response.ok) {
        toast({ title: 'Pengaturan disimpan', variant: 'success' })
      } else {
        const error = await response.json()
        toast({ title: error.error || 'Gagal menyimpan', variant: 'destructive' })
      }
    } catch (error) {
      console.error('Failed to save settings:', error)
      toast({ title: 'Gagal menyimpan pengaturan', variant: 'destructive' })
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pengaturan Toko</h1>
          <p className="text-gray-500 mt-1">Konfigurasi umum toko online Anda</p>
        </div>
        <Button onClick={handleSave} disabled={isSaving}>
          <Save className="h-4 w-4 mr-2" />
          {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="store">Toko</TabsTrigger>
          <TabsTrigger value="shipping">Pengiriman</TabsTrigger>
          <TabsTrigger value="payment">Pembayaran</TabsTrigger>
          <TabsTrigger value="email">Email</TabsTrigger>
          <TabsTrigger value="notifications">Notifikasi</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
        </TabsList>

        {/* Store Settings */}
        <TabsContent value="store" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informasi Toko</CardTitle>
              <CardDescription>Informasi dasar yang ditampilkan di toko</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="storeName">Nama Toko *</Label>
                  <Input
                    id="storeName"
                    value={settings.store.name}
                    onChange={(e) => handleChange('store', 'name', e.target.value)}
                    placeholder="Nama toko Anda"
                  />
                </div>
                <div>
                  <Label htmlFor="storeEmail">Email Toko *</Label>
                  <Input
                    id="storeEmail"
                    type="email"
                    value={settings.store.email}
                    onChange={(e) => handleChange('store', 'email', e.target.value)}
                    placeholder="email@toko.com"
                  />
                </div>
                <div>
                  <Label htmlFor="storePhone">Telepon</Label>
                  <Input
                    id="storePhone"
                    value={settings.store.phone}
                    onChange={(e) => handleChange('store', 'phone', e.target.value)}
                    placeholder="+62 8xx xxxx xxxx"
                  />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="storeAddress">Alamat</Label>
                  <Input
                    id="storeAddress"
                    value={settings.store.address}
                    onChange={(e) => handleChange('store', 'address', e.target.value)}
                    placeholder="Alamat lengkap toko"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="storeDescription">Deskripsi Toko</Label>
                <textarea
                  id="storeDescription"
                  value={settings.store.description}
                  onChange={(e) => handleChange('store', 'description', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Deskripsi singkat tentang toko Anda..."
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="currency">Mata Uang</Label>
                  <Select value={settings.store.currency} onValueChange={(v) => handleChange('store', 'currency', v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="IDR">IDR (Rupiah Indonesia)</SelectItem>
                      <SelectItem value="USD">USD (US Dollar)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="timezone">Zona Waktu</Label>
                  <Select value={settings.store.timezone} onValueChange={(v) => handleChange('store', 'timezone', v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Asia/Jakarta">WIB (UTC+7)</SelectItem>
                      <SelectItem value="Asia/Makassar">WITA (UTC+8)</SelectItem>
                      <SelectItem value="Asia/Jayapura">WIT (UTC+9)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Shipping Settings */}
        <TabsContent value="shipping" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pengaturan Pengiriman</CardTitle>
              <CardDescription>Konfigurasi ongkir dan metode pengiriman</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="freeShippingThreshold">Ambang Gratis Ongkir (Rp)</Label>
                  <Input
                    id="freeShippingThreshold"
                    type="number"
                    value={settings.shipping.freeShippingThreshold}
                    onChange={(e) => handleChange('shipping', 'freeShippingThreshold', parseInt(e.target.value) || 0)}
                    placeholder="500000"
                    min="0"
                    step="1000"
                  />
                </div>
                <div>
                  <Label htmlFor="defaultShippingCost">Ongkir Default (Rp)</Label>
                  <Input
                    id="defaultShippingCost"
                    type="number"
                    value={settings.shipping.defaultShippingCost}
                    onChange={(e) => handleChange('shipping', 'defaultShippingCost', parseInt(e.target.value) || 0)}
                    placeholder="15000"
                    min="0"
                    step="1000"
                  />
                </div>
              </div>
              <Separator />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Aktifkan COD (Bayar di Tempat)</Label>
                    <p className="text-sm text-gray-500">Pelanggan membayar saat barang diterima</p>
                  </div>
                  <Switch
                    checked={settings.shipping.codEnabled}
                    onCheckedChange={(checked) => handleChange('shipping', 'codEnabled', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Aktifkan Ambil di Tempat</Label>
                    <p className="text-sm text-gray-500">Pelanggan mengambil sendiri di toko</p>
                  </div>
                  <Switch
                    checked={settings.shipping.pickupEnabled}
                    onCheckedChange={(checked) => handleChange('shipping', 'pickupEnabled', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment Settings */}
        <TabsContent value="payment" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Midtrans (Payment Gateway Indonesia)</CardTitle>
              <CardDescription>Konfigurasi Midtrans untuk pembayaran lokal (VA, e-Wallet, dll)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Aktifkan Midtrans</Label>
                  <p className="text-sm text-gray-500">Gunakan Midtrans sebagai payment gateway</p>
                </div>
                <Switch
                  checked={settings.payment.midtransEnabled}
                  onCheckedChange={(checked) => handleChange('payment', 'midtransEnabled', checked)}
                />
              </div>
              {settings.payment.midtransEnabled && (
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="midtransClientKey">Client Key</Label>
                    <div className="relative">
                      <Input
                        id="midtransClientKey"
                        type={showMidtransKey ? 'text' : 'password'}
                        value={settings.payment.midtransClientKey}
                        onChange={(e) => handleChange('payment', 'midtransClientKey', e.target.value)}
                        placeholder="Mid-client-xxxxx"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-[38px]"
                        onClick={() => setShowMidtransKey(!showMidtransKey)}
                      >
                        {showMidtransKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="midtransServerKey">Server Key</Label>
                    <div className="relative">
                      <Input
                        id="midtransServerKey"
                        type={showMidtransKey ? 'text' : 'password'}
                        value={settings.payment.midtransServerKey}
                        onChange={(e) => handleChange('payment', 'midtransServerKey', e.target.value)}
                        placeholder="Mid-server-xxxxx"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-[38px]"
                        onClick={() => setShowMidtransKey(!showMidtransKey)}
                      >
                        {showMidtransKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stripe (International Payments)</CardTitle>
              <CardDescription>Konfigurasi Stripe untuk pembayaran internasional (Kartu Kredit, dll)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Aktifkan Stripe</Label>
                  <p className="text-sm text-gray-500">Gunakan Stripe sebagai payment gateway</p>
                </div>
                <Switch
                  checked={settings.payment.stripeEnabled}
                  onCheckedChange={(checked) => handleChange('payment', 'stripeEnabled', checked)}
                />
              </div>
              {settings.payment.stripeEnabled && (
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="stripePublishableKey">Publishable Key</Label>
                    <div className="relative">
                      <Input
                        id="stripePublishableKey"
                        type={showStripeKey ? 'text' : 'password'}
                        value={settings.payment.stripePublishableKey}
                        onChange={(e) => handleChange('payment', 'stripePublishableKey', e.target.value)}
                        placeholder="pk_test_xxxxx"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-[38px]"
                        onClick={() => setShowStripeKey(!showStripeKey)}
                      >
                        {showStripeKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="stripeSecretKey">Secret Key</Label>
                    <div className="relative">
                      <Input
                        id="stripeSecretKey"
                        type={showStripeKey ? 'text' : 'password'}
                        value={settings.payment.stripeSecretKey}
                        onChange={(e) => handleChange('payment', 'stripeSecretKey', e.target.value)}
                        placeholder="sk_test_xxxxx"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-[38px]"
                        onClick={() => setShowStripeKey(!showStripeKey)}
                      >
                        {showStripeKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Settings */}
        <TabsContent value="email" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pengaturan SMTP</CardTitle>
              <CardDescription>Konfigurasi server email untuk notifikasi otomatis</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="smtpHost">SMTP Host</Label>
                  <Input
                    id="smtpHost"
                    value={settings.email.smtpHost}
                    onChange={(e) => handleChange('email', 'smtpHost', e.target.value)}
                    placeholder="smtp.gmail.com"
                  />
                </div>
                <div>
                  <Label htmlFor="smtpPort">SMTP Port</Label>
                  <Input
                    id="smtpPort"
                    type="number"
                    value={settings.email.smtpPort}
                    onChange={(e) => handleChange('email', 'smtpPort', parseInt(e.target.value) || 587)}
                    placeholder="587"
                    min="1"
                    max="65535"
                  />
                </div>
                <div>
                  <Label htmlFor="smtpUser">SMTP Username</Label>
                  <Input
                    id="smtpUser"
                    value={settings.email.smtpUser}
                    onChange={(e) => handleChange('email', 'smtpUser', e.target.value)}
                    placeholder="your-email@gmail.com"
                  />
                </div>
                <div>
                  <Label htmlFor="smtpPassword">SMTP Password</Label>
                  <div className="relative">
                    <Input
                      id="smtpPassword"
                      type={showSmtpPass ? 'text' : 'password'}
                      value={settings.email.smtpPassword}
                      onChange={(e) => handleChange('email', 'smtpPassword', e.target.value)}
                      placeholder="App password atau password SMTP"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-[38px]"
                      onClick={() => setShowSmtpPass(!showSmtpPass)}
                    >
                      {showSmtpPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <div>
                  <Label htmlFor="fromEmail">Email Pengirim</Label>
                  <Input
                    id="fromEmail"
                    type="email"
                    value={settings.email.fromEmail}
                    onChange={(e) => handleChange('email', 'fromEmail', e.target.value)}
                    placeholder="noreply@tokoku.com"
                  />
                </div>
                <div>
                  <Label htmlFor="fromName">Nama Pengirim</Label>
                  <Input
                    id="fromName"
                    value={settings.email.fromName}
                    onChange={(e) => handleChange('email', 'fromName', e.target.value)}
                    placeholder="Nama Toko Anda"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Settings */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notifikasi Pesanan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Email Pesanan Baru</Label>
                  <p className="text-sm text-gray-500">Kirim email ke admin saat ada pesanan baru</p>
                </div>
                <Switch
                  checked={settings.notifications.orderEmail}
                  onCheckedChange={(checked) => handleChange('notifications', 'orderEmail', checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>SMS Pesanan Baru</Label>
                  <p className="text-sm text-gray-500">Kirim SMS ke admin (memerlukan integrasi SMS gateway)</p>
                </div>
                <Switch
                  checked={settings.notifications.orderSms}
                  onCheckedChange={(checked) => handleChange('notifications', 'orderSms', checked)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notifikasi Stok</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Email Stok Rendah</Label>
                  <p className="text-sm text-gray-500">Kirim email ke admin saat stok produk menurun</p>
                </div>
                <Switch
                  checked={settings.notifications.lowStockEmail}
                  onCheckedChange={(checked) => handleChange('notifications', 'lowStockEmail', checked)}
                />
              </div>
              <div>
                <Label htmlFor="lowStockThreshold">Ambang Stok Rendah</Label>
                <Input
                  id="lowStockThreshold"
                  type="number"
                  value={settings.notifications.lowStockThreshold}
                  onChange={(e) => handleChange('notifications', 'lowStockThreshold', parseInt(e.target.value) || 10)}
                  placeholder="10"
                  min="1"
                  max="1000"
                  className="w-[100px]"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SEO Settings */}
        <TabsContent value="seo" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pengaturan SEO</CardTitle>
              <CardDescription>Optimasi mesin pencari untuk toko Anda</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="metaTitle">Meta Title</Label>
                <Input
                  id="metaTitle"
                  value={settings.seo.metaTitle}
                  onChange={(e) => handleChange('seo', 'metaTitle', e.target.value)}
                  placeholder="Nama Toko - Toko Online Terbaik"
                  maxLength={60}
                />
                <p className="text-xs text-gray-500 mt-1">Maksimal 60 karakter</p>
              </div>
              <div>
                <Label htmlFor="metaDescription">Meta Description</Label>
                <textarea
                  id="metaDescription"
                  value={settings.seo.metaDescription}
                  onChange={(e) => handleChange('seo', 'metaDescription', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Deskripsi toko untuk hasil pencarian..."
                  maxLength={160}
                />
                <p className="text-xs text-gray-500 mt-1">Maksimal 160 karakter</p>
              </div>
              <div>
                <Label htmlFor="metaKeywords">Meta Keywords</Label>
                <Input
                  id="metaKeywords"
                  value={settings.seo.metaKeywords}
                  onChange={(e) => handleChange('seo', 'metaKeywords', e.target.value)}
                  placeholder="toko online, belanja online, fashion, electronics"
                />
                <p className="text-xs text-gray-500 mt-1">Pisahkan dengan koma</p>
              </div>
              <div>
                <Label htmlFor="ogImage">Open Graph Image (URL)</Label>
                <Input
                  id="ogImage"
                  value={settings.seo.ogImage}
                  onChange={(e) => handleChange('seo', 'ogImage', e.target.value)}
                  placeholder="https://tokoku.com/og-image.jpg"
                />
                <p className="text-xs text-gray-500 mt-1">Gambar yang ditampilkan saat dibagikan ke media sosial (1200x630px)</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}