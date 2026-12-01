import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, ShoppingCart, Users, DollarSign, ArrowUpRight, ArrowDownRight } from 'lucide-react'

const stats = [
  {
    name: 'Total Pendapatan',
    value: 'Rp 124.500.000',
    change: '+12.5%',
    trend: 'up',
    icon: DollarSign,
    color: 'text-green-600 bg-green-100',
  },
  {
    name: 'Total Pesanan',
    value: '1.234',
    change: '+8.2%',
    trend: 'up',
    icon: ShoppingCart,
    color: 'text-blue-600 bg-blue-100',
  },
  {
    name: 'Pelanggan Baru',
    value: '567',
    change: '-2.1%',
    trend: 'down',
    icon: Users,
    color: 'text-purple-600 bg-purple-100',
  },
  {
    name: 'Konversi',
    value: '3.24%',
    change: '+0.5%',
    trend: 'up',
    icon: TrendingUp,
    color: 'text-orange-600 bg-orange-100',
  },
]

const recentOrders = [
  { id: 'ORD-2024-001', customer: 'Budi Santoso', total: 'Rp 2.450.000', status: 'DELIVERED', date: '2024-01-15' },
  { id: 'ORD-2024-002', customer: 'Siti Rahayu', total: 'Rp 1.200.000', status: 'SHIPPED', date: '2024-01-15' },
  { id: 'ORD-2024-003', customer: 'Ahmad Wijaya', total: 'Rp 3.100.000', status: 'PROCESSING', date: '2024-01-14' },
  { id: 'ORD-2024-004', customer: 'Dewi Lestari', total: 'Rp 850.000', status: 'PENDING', date: '2024-01-14' },
  { id: 'ORD-2024-005', customer: 'Rudi Hartono', total: 'Rp 4.200.000', status: 'CONFIRMED', date: '2024-01-13' },
]

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-purple-100 text-purple-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-gray-100 text-gray-800',
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Ringkasan performa toko Anda</p>
        </div>
        <div className="flex items-center gap-2">
          <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary">
            <option>7 hari terakhir</option>
            <option>30 hari terakhir</option>
            <option>90 hari terakhir</option>
            <option>Tahun ini</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          const TrendIcon = stat.trend === 'up' ? ArrowUpRight : ArrowDownRight
          return (
            <Card key={stat.name}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">{stat.name}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                <p className={`text-xs font-medium mt-1 ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                  <TrendIcon className="h-3 w-3 inline mr-1" />
                  {stat.change} vs periode sebelumnya
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Charts placeholder & Recent Orders */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue Chart Placeholder */}
        <Card>
          <CardHeader>
            <CardTitle>Pendapatan 7 Hari Terakhir</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <TrendingUp className="mx-auto h-12 w-12 text-gray-300 mb-2" />
                <p>Chart pendapatan akan ditampilkan di sini</p>
                <p className="text-sm">Integrasikan dengan Recharts atau Chart.js</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Pesanan Terbaru</CardTitle>
              <a href="/admin/orders" className="text-sm text-primary-600 hover:underline">
                Lihat Semua
              </a>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Pesanan</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Pelanggan</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <a href={`/admin/orders/${order.id}`} className="font-medium text-gray-900 hover:text-primary-600">
                          {order.id}
                        </a>
                      </td>
                      <td className="py-4 px-4 text-gray-600">{order.customer}</td>
                      <td className="py-4 px-4 font-medium text-gray-900">{order.total}</td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusColors[order.status]}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-500 text-sm">{order.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Aksi Cepat</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <a href="/admin/products/new" className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors">
              <Package className="h-8 w-8 text-primary-600 mb-2" />
              <h3 className="font-medium text-gray-900">Tambah Produk</h3>
              <p className="text-sm text-gray-500 mt-1">Buat produk baru untuk toko</p>
            </a>
            <a href="/admin/orders" className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors">
              <ShoppingCart className="h-8 w-8 text-primary-600 mb-2" />
              <h3 className="font-medium text-gray-900">Kelola Pesanan</h3>
              <p className="text-sm text-gray-500 mt-1">Lihat dan proses pesanan masuk</p>
            </a>
            <a href="/admin/users" className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors">
              <Users className="h-8 w-8 text-primary-600 mb-2" />
              <h3 className="font-medium text-gray-900">Pelanggan</h3>
              <p className="text-sm text-gray-500 mt-1">Kelola data pelanggan</p>
            </a>
            <a href="/admin/settings" className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors">
              <TrendingUp className="h-8 w-8 text-primary-600 mb-2" />
              <h3 className="font-medium text-gray-900">Pengaturan</h3>
              <p className="text-sm text-gray-500 mt-1">Konfigurasi toko</p>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}