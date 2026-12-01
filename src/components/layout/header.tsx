'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { ShoppingBag, User, Heart, Menu, X, Search } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCartStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const navigation = [
  { name: 'Beranda', href: '/' },
  { name: 'Produk', href: '/products' },
  { name: 'Kategori', href: '/categories' },
  { name: 'Tentang', href: '/about' },
  { name: 'Kontak', href: '/contact' },
]

export function Header() {
  const { data: session } = useSession()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { items, getTotalItems } = useCartStore()
  const cartCount = getTotalItems()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      {/* Top Bar */}
      <div className="hidden md:flex h-10 items-center justify-between border-b border-gray-200 bg-gray-50 px-4 text-xs text-gray-500">
        <div className="flex items-center gap-4">
          <span>Gratis ongkir untuk pembelian minimal Rp 500.000</span>
          <span>•</span>
          <span>Retur gratis 30 hari</span>
        </div>
        <div className="flex items-center gap-4">
          {session ? (
            <>
              <Link href="/account" className="hover:text-gray-900 transition-colors">
                Akun Saya
              </Link>
              <Link href="/account/orders" className="hover:text-gray-900 transition-colors">
                Pesanan
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-gray-900 transition-colors">
                Masuk
              </Link>
              <Link href="/register" className="hover:text-gray-900 transition-colors">
                Daftar
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Main Header */}
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 rounded-md text-gray-500 hover:bg-gray-100"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-gray-900" aria-label="Beranda">
          <ShoppingBag className="h-8 w-8 text-primary" />
          <span>TokoKita</span>
        </Link>

        {/* Search */}
        <div className={cn('flex-1 max-w-md mx-6 hidden md:block', searchOpen && 'md:hidden')}>
          <form role="search" className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input
              type="search"
              placeholder="Cari produk..."
              className="w-full h-10 pl-10 pr-4 rounded-full border border-gray-200 bg-gray-50 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent focus:bg-white transition-all"
              aria-label="Cari produk"
            />
          </form>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 md:gap-4">
          {/* Search Mobile */}
          <button
            className="md:hidden p-2 rounded-md text-gray-500 hover:bg-gray-100"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label={searchOpen ? 'Tutup pencarian' : 'Buka pencarian'}
          >
            <Search className="h-5 w-5" />
          </button>

          {/* Wishlist */}
          <Link href="/wishlist" className="relative p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors" aria-label="Wishlist">
            <Heart className="h-5 w-5" />
          </Link>

          {/* Cart */}
          <Link href="/cart" className="relative p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors" aria-label="Keranjang belanja">
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-medium text-white">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>

          {/* User Menu */}
          {session ? (
            <div className="relative">
              <button className="flex items-center gap-2 p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors" aria-label="Menu pengguna">
                <User className="h-5 w-5" />
                <span className="hidden sm:block text-sm font-medium">{session.user?.name || 'Akun'}</span>
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link href="/login" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">
                Masuk
              </Link>
              <Button asChild size="sm">
                <Link href="/register">Daftar</Link>
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white py-4 px-4">
          <nav className="flex flex-col gap-2">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="px-3 py-2 rounded-md text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      )}

      {/* Mobile Search */}
      {searchOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white py-4 px-4">
          <form role="search" className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input
              type="search"
              placeholder="Cari produk..."
              className="w-full h-10 pl-10 pr-4 rounded-full border border-gray-200 bg-gray-50 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent focus:bg-white transition-all"
              aria-label="Cari produk"
              autoFocus
            />
          </form>
        </div>
      )}
    </header>
  )
}