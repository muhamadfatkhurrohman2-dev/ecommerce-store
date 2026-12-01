import Link from 'next/link'
import { ShoppingBag, Truck, Shield, RotateCcw, ArrowRight, Star, Tag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'

const features = [
  { icon: Truck, title: 'Pengiriman Cepat', desc: 'Dikirim hari yang sama untuk order sebelum 12.00 WIB' },
  { icon: RotateCcw, title: 'Retur 30 Hari', desc: 'Retur gratis & mudah tanpa alasan ribet' },
  { icon: Shield, title: 'Garansi Resmi', desc: 'Produk 100% original bergaransi resmi distributor' },
  { icon: Tag, title: 'Harga Terbaik', desc: 'Harga kompetitif dengan promo menarik setiap hari' },
]

const categories = [
  { name: 'Elektronik', slug: 'elektronik', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=300&fit=crop', productCount: '1,234' },
  { name: 'Fashion', slug: 'fashion', image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop', productCount: '2,567' },
  { name: 'Rumah Tangga', slug: 'rumah-tangga', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop', productCount: '890' },
  { name: 'Kesehatan', slug: 'kesehatan', image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400&h=300&fit=crop', productCount: '456' },
  { name: 'Olahraga', slug: 'olahraga', image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop', productCount: '678' },
  { name: 'Otomotif', slug: 'otomotif', image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400&h=300&fit=crop', productCount: '234' },
]

const featuredProducts = [
  {
    id: '1',
    name: 'iPhone 15 Pro Max 256GB',
    slug: 'iphone-15-pro-max-256gb',
    price: 18999000,
    compareAtPrice: 19999000,
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&h=400&fit=crop',
    rating: 4.9,
    reviewCount: 128,
    badge: 'Bestseller',
  },
  {
    id: '2',
    name: 'Samsung Galaxy S24 Ultra',
    slug: 'samsung-galaxy-s24-ultra',
    price: 17499000,
    compareAtPrice: 18499000,
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&h=400&fit=crop',
    rating: 4.8,
    reviewCount: 95,
    badge: 'Baru',
  },
  {
    id: '3',
    name: 'MacBook Air M3 13"',
    slug: 'macbook-air-m3-13',
    price: 15999000,
    compareAtPrice: 16999000,
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop',
    rating: 4.9,
    reviewCount: 67,
    badge: 'Promo',
  },
  {
    id: '4',
    name: 'Sony WH-1000XM5 Headphone',
    slug: 'sony-wh1000xm5-headphone',
    price: 4299000,
    compareAtPrice: 4999000,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
    rating: 4.8,
    reviewCount: 234,
  },
  {
    id: '5',
    name: 'Nike Air Max 270 React',
    slug: 'nike-air-max-270-react',
    price: 1299000,
    compareAtPrice: 1599000,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
    rating: 4.7,
    reviewCount: 189,
    badge: 'Flash Sale',
  },
  {
    id: '6',
    name: 'Dyson V15 Detect Vacuum',
    slug: 'dyson-v15-detect-vacuum',
    price: 8999000,
    compareAtPrice: 9999000,
    image: 'https://images.unsplash.com/photo-1558295524-3c8b3f4c71f5?w=400&h=400&fit=crop',
    rating: 4.8,
    reviewCount: 56,
  },
  {
    id: '7',
    name: 'Instant Pot Duo 7-in-1',
    slug: 'instant-pot-duo-7-in-1',
    price: 1299000,
    compareAtPrice: 1599000,
    image: 'https://images.unsplash.com/photo-1584990347437-8a5b5b5b5b5b?w=400&h=400&fit=crop',
    rating: 4.7,
    reviewCount: 312,
  },
  {
    id: '8',
    name: 'Logitech MX Master 3S',
    slug: 'logitech-mx-master-3s',
    price: 1499000,
    compareAtPrice: 1799000,
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop',
    rating: 4.9,
    reviewCount: 87,
  },
]

function formatPrice(price: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(price)
}

function ProductCard({ product }: { product: typeof featuredProducts[0] }) {
  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0

  return (
    <Card className="group h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {product.badge && (
          <span className="absolute top-3 left-3 px-2 py-1 text-xs font-semibold text-white rounded-full bg-primary">
            {product.badge}
          </span>
        )}
        {discount > 0 && (
          <span className="absolute top-3 right-3 px-2 py-1 text-xs font-semibold text-white rounded-full bg-destructive">
            -{discount}%
          </span>
        )}
      </div>
      <CardContent className="flex-1 flex flex-col p-4">
        <h3 className="font-medium text-gray-900 line-clamp-2 group-hover:text-primary transition-colors">
          {product.name}
        </h3>
        <div className="mt-2 flex items-center gap-2">
          <div className="flex items-center gap-1 text-yellow-500">
            <Star className="h-4 w-4 fill-current" aria-hidden="true" />
            <span className="text-sm font-medium">{product.rating}</span>
            <span className="text-sm text-gray-500">({product.reviewCount})</span>
          </div>
        </div>
        <div className="mt-auto flex items-center gap-2">
          <span className="text-lg font-bold text-gray-900">{formatPrice(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-sm text-gray-400 line-through">{formatPrice(product.compareAtPrice)}</span>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Link
          href={`/products/${product.slug}`}
          className="w-full"
        >
          <Button className="w-full" variant="outline" size="sm">
            Lihat Detail <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  )
}

function CategoryCard({ category }: { category: typeof categories[0] }) {
  return (
    <Link href={`/products?category=${category.slug}`} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
        <img
          src={category.image}
          alt={category.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
          <h3 className="font-semibold text-lg">{category.name}</h3>
          <p className="text-sm opacity-90">{category.productCount} produk</p>
        </div>
      </div>
    </Link>
  )
}

export default function HomePage() {
  return (
    <div className="flex-1">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white">
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-5" aria-hidden="true" />
        <div className="relative container py-20 md:py-32">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6 animate-fade-in">
              Belanja Online{' '}
              <span className="text-yellow-300">Lebih Mudah,</span>
              Lebih Cepat, Lebih Aman
            </h1>
            <p className="text-lg md:text-xl text-primary-100 mb-8 max-w-2xl animate-slide-up">
              Jutaan produk berkualitas, gratis ongkir, retur 30 hari, dan garansi resmi.
              Temukan kebutuhanmu di sini sekarang!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 animate-slide-up">
              <Button size="xl" asChild className="bg-white text-primary-600 hover:bg-primary-50 shadow-lg">
                <Link href="/products">Belanja Sekarang</Link>
              </Button>
              <Button size="xl" asChild variant="outline" className="border-white text-white hover:bg-white/10">
                <Link href="/categories">Lihat Kategori</Link>
              </Button>
            </div>
          </div>
        </div>
        {/* Floating cards */}
        <div className="absolute bottom-0 left-0 right-0 -translate-y-1/2 px-4 md:px-6 lg:px-8 pointer-events-none">
          <div className="container mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center pointer-events-auto hover:bg-white/20 transition-colors"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
                  <feature.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-semibold">{feature.title}</h3>
                <p className="text-sm text-primary-100 mt-1">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 md:py-24 bg-white">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Belanja per Kategori</h2>
              <p className="text-gray-500 mt-1">Temukan produk favoritmu di kategori populer</p>
            </div>
            <Button asChild variant="ghost">
              <Link href="/categories">Lihat Semua <ArrowRight className="h-4 w-4 ml-1" /></Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              <CategoryCard key={category.slug} category={category} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 md:py-24 bg-gray-50">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Produk Unggulan</h2>
              <p className="text-gray-500 mt-1">Produk terbaik yang dipilih khusus untukmu</p>
            </div>
            <Button asChild variant="ghost">
              <Link href="/products">Lihat Semua <ArrowRight className="h-4 w-4 ml-1" /></Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-gray-900 text-white">
        <div className="container text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Belum Punya Akun?</h2>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
            Daftar sekarang dan dapatkan voucher diskon 10% untuk pembelian pertama.
            Plus akses eksklusif ke flash sale dan produk baru!
          </p>
          <Button size="xl" asChild className="w-full sm:w-auto">
            <Link href="/register">Daftar Gratis & Dapatkan Diskon</Link>
          </Button>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-primary-50">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Dapatkan Promo Eksklusif</h2>
            <p className="text-gray-500 mb-6">Masukkan emailmu untuk menerima update promo terbaru, flash sale, dan produk baru.</p>
            <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" action="/api/newsletter" method="POST">
              <input
                type="email"
                name="email"
                placeholder="Masukkan email Anda"
                required
                className="flex-1 h-12 px-4 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                aria-label="Email untuk newsletter"
              />
              <Button type="submit" className="whitespace-nowrap">
                Langganan
              </Button>
            </form>
            <p className="text-xs text-gray-500 mt-3">Tidak ada spam. Hanya promo terbaik. Bisa unsubscribe kapan saja.</p>
          </div>
        </div>
      </section>
    </div>
  )
}