'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { User, Lock, Bell, Shield, Loader2, Save, AlertCircle, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { toast } from '@/hooks/use-toast'

interface UserProfile {
  id: string
  name: string | null
  email: string
  emailVerified: Date | null
  image: string | null
  role: string
  phone: string | null
  createdAt: string
}

interface NotificationSettings {
  emailOrders: boolean
  emailPromotions: boolean
  emailNewsletter: boolean
  smsOrders: boolean
  pushOrders: boolean
}

const initialProfileData = {
  name: '',
  email: '',
  phone: '',
}

const initialPasswordData = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
}

const initialNotificationData: NotificationSettings = {
  emailOrders: true,
  emailPromotions: true,
  emailNewsletter: false,
  smsOrders: false,
  pushOrders: true,
}

export default function AccountSettingsPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'notifications'>('profile')
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<UserProfile | null>(null)
  const [profileData, setProfileData] = useState(initialProfileData)
  const [passwordData, setPasswordData] = useState(initialPasswordData)
  const [notificationData, setNotificationData] = useState(initialNotificationData)
  const [isSaving, setIsSaving] = useState<string | null>(null)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const fetchUser = async () => {
    try {
      const response = await fetch('/api/account/profile')
      if (response.ok) {
        const data = await response.json()
        setUser(data.user)
        setProfileData({
          name: data.user.name || '',
          email: data.user.email,
          phone: data.user.phone || '',
        })
      }
    } catch (error) {
      console.error('Failed to fetch user:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchNotifications = async () => {
    try {
      const response = await fetch('/api/account/notifications')
      if (response.ok) {
        const data = await response.json()
        setNotificationData(data.settings)
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
    }
  }

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setProfileData(prev => ({ ...prev, [name]: value }))
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setPasswordData(prev => ({ ...prev, [name]: value }))
  }

  const handleNotificationChange = (key: keyof NotificationSettings, value: boolean) => {
    setNotificationData(prev => ({ ...prev, [key]: value }))
  }

  const handleProfileSave = async () => {
    setIsSaving('profile')
    try {
      const response = await fetch('/api/account/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      })

      if (response.ok) {
        toast({ title: 'Profil diperbarui', variant: 'success' })
        fetchUser()
      } else {
        const error = await response.json()
        toast({ title: error.error || 'Gagal memperbarui profil', variant: 'destructive' })
      }
    } catch (error) {
      console.error('Failed to save profile:', error)
      toast({ title: 'Gagal memperbarui profil', variant: 'destructive' })
    } finally {
      setIsSaving(null)
    }
  }

  const handlePasswordSave = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({ title: 'Konfirmasi kata sandi tidak cocok', variant: 'destructive' })
      return
    }

    if (passwordData.newPassword.length < 8) {
      toast({ title: 'Kata sandi minimal 8 karakter', variant: 'destructive' })
      return
    }

    setIsSaving('password')
    try {
      const response = await fetch('/api/account/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(passwordData),
      })

      if (response.ok) {
        toast({ title: 'Kata sandi diperbarui', variant: 'success' })
        setPasswordData(initialPasswordData)
      } else {
        const error = await response.json()
        toast({ title: error.error || 'Gagal memperbarui kata sandi', variant: 'destructive' })
      }
    } catch (error) {
      console.error('Failed to save password:', error)
      toast({ title: 'Gagal memperbarui kata sandi', variant: 'destructive' })
    } finally {
      setIsSaving(null)
    }
  }

  const handleNotificationsSave = async () => {
    setIsSaving('notifications')
    try {
      const response = await fetch('/api/account/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notificationData),
      })

      if (response.ok) {
        toast({ title: 'Preferensi notifikasi diperbarui', variant: 'success' })
      } else {
        toast({ title: 'Gagal memperbarui notifikasi', variant: 'destructive' })
      }
    } catch (error) {
      console.error('Failed to save notifications:', error)
      toast({ title: 'Gagal memperbarui notifikasi', variant: 'destructive' })
    } finally {
      setIsSaving(null)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary mb-3" />
          <p className="text-gray-600">Memuat pengaturan...</p>
        </div>
      </div>
    )
  }

  const tabs = [
    { id: 'profile', label: 'Profil', icon: User },
    { id: 'password', label: 'Kata Sandi', icon: Lock },
    { id: 'notifications', label: 'Notifikasi', icon: Bell },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pengaturan Akun</h1>
        <p className="text-gray-500 mt-1">Kelola profil, keamanan, dan preferensi notifikasi Anda</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-8" aria-label="Pengaturan tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-1 py-4 border-b-2 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-5 w-5" />
                {tab.label}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Informasi Profil
            </CardTitle>
            <CardDescription>Kelola informasi pribadi Anda</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center overflow-hidden">
                  {user?.image ? (
                    <img src={user.image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <User className="h-10 w-10 text-primary-600" />
                  )}
                </div>
                <Button variant="outline" size="sm" className="absolute bottom-0 right-0 transform translate-x-1/2 translate-y-1/2">
                  Ganti Foto
                </Button>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">{user?.name || 'Nama tidak diatur'}</h3>
                <p className="text-gray-500">{user?.email}</p>
                {user?.role === 'ADMIN' && (
                  <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700 mt-1">
                    Administrator
                  </span>
                )}
              </div>
            </div>

            <Separator />

            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="name">Nama Lengkap</Label>
                <Input
                  id="name"
                  name="name"
                  value={profileData.name}
                  onChange={handleProfileChange}
                  placeholder="Masukkan nama lengkap"
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={profileData.email}
                  disabled
                  className="bg-gray-50"
                />
                <p className="text-xs text-gray-500 mt-1">Email tidak dapat diubah</p>
              </div>
              <div>
                <Label htmlFor="phone">Nomor Telepon</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={profileData.phone}
                  onChange={handleProfileChange}
                  placeholder="08xxxxxxxxxx"
                />
              </div>
              <div>
                <Label>Bergabung Sejak</Label>
                <Input
                  value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}
                  disabled
                  className="bg-gray-50"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button onClick={handleProfileSave} disabled={isSaving === 'profile'}>
                {isSaving === 'profile' ? 'Menyimpan...' : 'Simpan Perubahan'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Password Tab */}
      {activeTab === 'password' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              Ubah Kata Sandi
            </CardTitle>
            <CardDescription>Pastikan kata sandi Anda kuat dan unik</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="currentPassword">Kata Sandi Saat Ini</Label>
                <div className="relative">
                  <Input
                    id="currentPassword"
                    name="currentPassword"
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    placeholder="Masukkan kata sandi saat ini"
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    aria-label={showCurrentPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showCurrentPassword ? (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <Label htmlFor="newPassword">Kata Sandi Baru</Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    name="newPassword"
                    type={showNewPassword ? 'text' : 'password'}
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="Masukkan kata sandi baru"
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    aria-label={showNewPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showNewPassword ? (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    )}
                  </button>
                </div>
                {passwordData.newPassword && (
                  <PasswordStrength password={passwordData.newPassword} />
                )}
              </div>

              <div>
                <Label htmlFor="confirmPassword">Konfirmasi Kata Sandi Baru</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Masukkan ulang kata sandi baru"
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showConfirmPassword ? (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    )}
                  </button>
                </div>
                {passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword && (
                  <p className="text-sm text-red-500 mt-1">Kata sandi tidak cocok</p>
                )}
              </div>
            </div>

            <Separator />

            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Tips Keamanan
              </h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Gunakan minimal 8 karakter</li>
                <li>• Kombinasikan huruf besar, kecil, angka, dan simbol</li>
                <li>• Jangan gunakan informasi pribadi (nama, tanggal lahir)</li>
                <li>• Gunakan kata sandi unik untuk setiap akun</li>
                <li>• Pertimbangkan menggunakan password manager</li>
              </ul>
            </div>

            <div className="flex justify-end">
              <Button onClick={handlePasswordSave} disabled={isSaving === 'password'}>
                {isSaving === 'password' ? 'Menyimpan...' : 'Ubah Kata Sandi'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Preferensi Notifikasi
            </CardTitle>
            <CardDescription>Kelola jenis notifikasi yang ingin Anda terima</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Email Notifications</h3>
              <div className="space-y-4">
                <NotificationToggle
                  label="Konfirmasi & Update Pesanan"
                  description="Pembayaran, pengiriman, dan status pesanan"
                  checked={notificationData.emailOrders}
                  onChange={(checked) => handleNotificationChange('emailOrders', checked)}
                />
                <NotificationToggle
                  label="Promosi & Penawaran Khusus"
                  description="Diskon, flash sale, dan kode kupon eksklusif"
                  checked={notificationData.emailPromotions}
                  onChange={(checked) => handleNotificationChange('emailPromotions', checked)}
                />
                <NotificationToggle
                  label="Newsletter Mingguan"
                  description="Produk baru, tips, dan update toko"
                  checked={notificationData.emailNewsletter}
                  onChange={(checked) => handleNotificationChange('emailNewsletter', checked)}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">SMS Notifications</h3>
              <div className="space-y-4">
                <NotificationToggle
                  label="Update Pesanan via SMS"
                  description="Notifikasi status pesanan penting via SMS"
                  checked={notificationData.smsOrders}
                  onChange={(checked) => handleNotificationChange('smsOrders', checked)}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Push Notifications</h3>
              <div className="space-y-4">
                <NotificationToggle
                  label="Notifikasi Aplikasi"
                  description="Update pesanan dan promosi di aplikasi"
                  checked={notificationData.pushOrders}
                  onChange={(checked) => handleNotificationChange('pushOrders', checked)}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button onClick={handleNotificationsSave} disabled={isSaving === 'notifications'}>
                {isSaving === 'notifications' ? 'Menyimpan...' : 'Simpan Preferensi'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Danger Zone */}
      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <AlertCircle className="h-5 w-5" />
            Zona Bahaya
          </CardTitle>
          <CardDescription>Tindakan yang tidak dapat dibatalkan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900">Hapus Akun</h4>
              <p className="text-sm text-gray-500">Menghapus akun secara permanen beserta semua data</p>
            </div>
            <Button variant="destructive" onClick={() => alert('Fitur hapus akun belum tersedia')}>
              Hapus Akun
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function NotificationToggle({ label, description, checked, onChange }: {
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="font-medium text-gray-900">{label}</p>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onChange}
      />
    </div>
  )
}

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { test: password.length >= 8, label: 'Minimal 8 karakter' },
    { test: /[A-Z]/.test(password), label: 'Huruf besar' },
    { test: /[a-z]/.test(password), label: 'Huruf kecil' },
    { test: /[0-9]/.test(password), label: 'Angka' },
    { test: /[^A-Za-z0-9]/.test(password), label: 'Simbol' },
  ]

  const passed = checks.filter(c => c.test).length
  const strength = passed <= 2 ? 'weak' : passed <= 3 ? 'fair' : passed <= 4 ? 'good' : 'strong'
  const colors = {
    weak: 'bg-red-500',
    fair: 'bg-yellow-500',
    good: 'bg-blue-500',
    strong: 'bg-green-500',
  }
  const labels = {
    weak: 'Lemah',
    fair: 'Cukup',
    good: 'Baik',
    strong: 'Kuat',
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${colors[strength]}`}
            style={{ width: `${(passed / checks.length) * 100}%` }}
          />
        </div>
        <span className="text-sm font-medium text-gray-600 capitalize">{labels[strength]}</span>
      </div>
      <div className="grid sm:grid-cols-2 gap-2 text-xs">
        {checks.map((check, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <CheckCircle className={`h-3.5 w-3.5 ${check.test ? 'text-green-500' : 'text-gray-300'}`} />
            <span className={`${check.test ? 'text-green-700' : 'text-gray-500'}`}>{check.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}