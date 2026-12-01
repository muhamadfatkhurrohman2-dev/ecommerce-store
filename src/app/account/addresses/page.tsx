'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { MapPin, Plus, Edit, Trash2, Check, Loader2, Home, Building, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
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

interface FormData {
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

const initialFormData: FormData = {
  label: 'Rumah',
  recipientName: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  village: '',
  detail: '',
  postalCode: '',
  isDefault: false,
}

const addressLabels = [
  { value: 'Rumah', label: 'Rumah', icon: Home },
  { value: 'Kantor', label: 'Kantor', icon: Building },
  { value: 'Lainnya', label: 'Lainnya', icon: Mail },
]

export default function AccountAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingAddress, setEditingAddress] = useState<Address | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState<FormData>(initialFormData)

  const fetchAddresses = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/account/addresses')
      if (response.ok) {
        const data = await response.json()
        setAddresses(data.addresses)
      }
    } catch (error) {
      console.error('Failed to fetch addresses:', error)
      toast({ title: 'Gagal memuat alamat', variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchAddresses()
  }, [])

  const openCreateDialog = () => {
    setEditingAddress(null)
    setFormData(initialFormData)
    setIsDialogOpen(true)
  }

  const openEditDialog = (address: Address) => {
    setEditingAddress(address)
    setFormData({
      label: address.label,
      recipientName: address.recipientName,
      phone: address.phone,
      province: address.province,
      city: address.city,
      district: address.district,
      village: address.village,
      detail: address.detail,
      postalCode: address.postalCode,
      isDefault: address.isDefault,
    })
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const url = editingAddress
        ? `/api/account/addresses/${editingAddress.id}`
        : '/api/account/addresses'
      const method = editingAddress ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        toast({
          title: editingAddress ? 'Alamat diperbarui' : 'Alamat ditambahkan',
          variant: 'success',
        })
        setIsDialogOpen(false)
        fetchAddresses()
      } else {
        const error = await response.json()
        toast({ title: error.error || 'Gagal menyimpan alamat', variant: 'destructive' })
      }
    } catch (error) {
      console.error('Failed to save address:', error)
      toast({ title: 'Gagal menyimpan alamat', variant: 'destructive' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus alamat ini?')) return

    try {
      const response = await fetch(`/api/account/addresses/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast({ title: 'Alamat dihapus', variant: 'success' })
        fetchAddresses()
      } else {
        toast({ title: 'Gagal menghapus alamat', variant: 'destructive' })
      }
    } catch (error) {
      console.error('Failed to delete address:', error)
      toast({ title: 'Gagal menghapus alamat', variant: 'destructive' })
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Alamat Pengiriman</h1>
          <p className="text-gray-500 mt-1">Kelola alamat pengiriman untuk checkout yang lebih cepat</p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Tambah Alamat
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary mb-3" />
            <p className="text-gray-500">Memuat alamat...</p>
          </CardContent>
        </Card>
      ) : addresses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <MapPin className="mx-auto h-16 w-16 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">Belum ada alamat tersimpan</h3>
            <p className="text-gray-500 mb-4">Tambahkan alamat untuk mempercepat proses checkout</p>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Tambah Alamat Pertama
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {addresses.map((address) => {
            const LabelIcon = addressLabels.find(l => l.value === address.label)?.icon || Home
            return (
              <Card key={address.id} className={address.isDefault ? 'ring-2 ring-primary' : ''}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-700">
                          <LabelIcon className="h-3 w-3" />
                          {address.label}
                        </span>
                        {address.isDefault && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                            <Check className="h-3 w-3" />
                            Utama
                          </span>
                        )}
                      </div>
                      <p className="font-medium text-gray-900">{address.recipientName}</p>
                      <p className="text-sm text-gray-500">{address.phone}</p>
                      <p className="text-sm text-gray-600 mt-2 whitespace-pre-wrap">
                        {address.detail}
                        <br />
                        {address.village}, {address.district}
                        <br />
                        {address.city}, {address.province} {address.postalCode}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 ml-4">
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(address)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(address.id)} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Add/Edit Address Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingAddress ? 'Edit Alamat' : 'Tambah Alamat Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div>
                <Label htmlFor="label">Label Alamat</Label>
                <select
                  id="label"
                  name="label"
                  value={formData.label}
                  onChange={handleInputChange}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  {addressLabels.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="recipientName">Nama Penerima <span className="text-red-500">*</span></Label>
                <Input
                  id="recipientName"
                  name="recipientName"
                  value={formData.recipientName}
                  onChange={handleInputChange}
                  placeholder="Nama lengkap penerima"
                  required
                />
              </div>

              <div>
                <Label htmlFor="phone">Nomor Telepon <span className="text-red-500">*</span></Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="08xxxxxxxxxx"
                  required
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="province">Provinsi <span className="text-red-500">*</span></Label>
                  <Input
                    id="province"
                    name="province"
                    value={formData.province}
                    onChange={handleInputChange}
                    placeholder="Contoh: Jawa Barat"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="city">Kota/Kabupaten <span className="text-red-500">*</span></Label>
                  <Input
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    placeholder="Contoh: Bandung"
                    required
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="district">Kecamatan <span className="text-red-500">*</span></Label>
                  <Input
                    id="district"
                    name="district"
                    value={formData.district}
                    onChange={handleInputChange}
                    placeholder="Contoh: Cibeunying Kaler"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="village">Kelurahan/Desa <span className="text-red-500">*</span></Label>
                  <Input
                    id="village"
                    name="village"
                    value={formData.village}
                    onChange={handleInputChange}
                    placeholder="Contoh: Cibeunying"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="detail">Alamat Lengkap <span className="text-red-500">*</span></Label>
                <Input
                  id="detail"
                  name="detail"
                  asChild
                  required
                >
                  <textarea
                    name="detail"
                    value={formData.detail}
                    onChange={handleInputChange}
                    placeholder="Nama jalan, nomor rumah, RT/RW, landmark, dll"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                    rows={3}
                  />
                </Input>
              </div>

              <div>
                <Label htmlFor="postalCode">Kode Pos <span className="text-red-500">*</span></Label>
                <Input
                  id="postalCode"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleInputChange}
                  placeholder="Contoh: 40124"
                  required
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isDefault"
                  name="isDefault"
                  checked={formData.isDefault}
                  onChange={handleInputChange}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <Label htmlFor="isDefault" className="ml-2 text-sm text-gray-700">
                  Jadikan alamat utama (default untuk checkout)
                </Label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Menyimpan...' : (editingAddress ? 'Perbarui' : 'Simpan')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}