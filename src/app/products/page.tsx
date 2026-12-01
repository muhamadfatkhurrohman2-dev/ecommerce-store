'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { ChevronDown, Filter, X, Loader2, ShoppingBag, Heart, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { cn, formatCurrency, debounce } from '@/lib/utils'
import { useCartStore, useWishlistStore } from '@/lib/store'

interface Product {
  id: string
  name: string
  slug: string
  description: string
  shortDesc: string | null
  price: number
  compareAtPrice: number | null
  images: string[]
  rating: number
  reviewCount: number
  category: { name: string; slug: string }
  variants: Array<{ id: string; name: string; price: number; attributes: Record<string, string>; quantity: number }>
  isActive: boolean
  isFeatured: boolean
}

interface ProductsResponse {
  products: Product[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  filters: {
    categories: Array<{ id: string; name: string; slug: string }>
    priceRange: { min: number; max: number }
    brands: string[]
  }
}

const sortOptions = [
  { value: 'newest', label: 'Terbaru' },
  { value: 'price_asc', label: 'Harga Terendah' },
  { value: 'price_desc', label: 'Harga Tertinggi' },
  { value: 'rating', label: 'Rating Tertinggi' },
  { value: 'popular', label: 'Terlaris' },
]

const viewModes = ['grid', 'list'] as const

export default function ProductsPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 })
  const [filters, setFilters] = useState({
    categories: [] as string[],
    priceRange: { min: 0, max: 100000000 },
    search: '',
    sort: 'newest',
    inStock: true,
  })
  const [filterData, setFilterData] = useState<ProductsResponse['filters'] | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)

  const { addItem: addToCart } = useCartStore()
  const { addItem: addToWishlist, isInWishlist, toggleItem: toggleWishlist } = useWishlistStore()

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', pagination.page.toString())
      params.set('limit', pagination.limit.toString())

      if (filters.search) params.set('search', filters.search)
      if (filters.sort !== 'newest') params.set('sort', filters.sort)
      if (filters.inStock) params.set('inStock', 'true')
      if (filters.categories.length > 0) params.set('categories', filters.categories.join(','))
      if (filters.priceRange.min > 0) params.set('minPrice', filters.priceRange.min.toString())
      if (filters.priceRange.max < 100000000) params.set('maxPrice', filters.priceRange.max.toString())

      const response = await fetch(`/api/products?${params.toString()}`)
      const data: ProductsResponse = await response.json()

      setProducts(data.products)
      setPagination(prev => ({ ...prev, total: data.pagination.total, totalPages: data.pagination.totalPages }))
      setFilterData(data.filters)
    } catch (error) {
      console.error('Failed to fetch products:', error)
    } finally {
      setLoading(false)
    }
  }, [pagination.page, filters])

  useEffect(() => {
    // Initialize from URL params
    const initialFilters = {
      search: searchParams.get('search') || '',
      sort: searchParams.get('sort') || 'newest',
      categories: searchParams.get('categories')?.split(',').filter(Boolean) || [],
      inStock: searchParams.get('inStock') !== 'false',
      priceRange: {
        min: parseInt(searchParams.get('minPrice') || '0'),
        max: parseInt(searchParams.get('maxPrice') || '100000000'),
      },
    }
    setFilters(initialFilters)
    setPagination(prev => ({ ...prev, page: parseInt(searchParams.get('page') || '1') }))
  }, [searchParams])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const updateURL = useCallback((newFilters: typeof filters, newPage: number = 1) => {
    const params = new URLSearchParams()
    if (newFilters.search) params.set('search', newFilters.search)
    if (newFilters.sort !== 'newest') params.set('sort', newFilters.sort)
    if (newFilters.categories.length > 0) params.set('categories', newFilters.categories.join(','))
    if (newFilters.inStock) params.set('inStock', 'true')
    if (newFilters.priceRange.min > 0) params.set('minPrice', newFilters.priceRange.min.toString())
    if (newFilters.priceRange.max < 100000000) params.set('maxPrice', newFilters.priceRange.max.toString())
    if (newPage > 1) params.set('page', newPage.toString())

    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }, [router, pathname])

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    updateURL(newFilters, 1)
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const handleSortChange = (sort: string) => {
    handleFilterChange('sort', sort)
  }

  const handleCategoryToggle = (categorySlug: string) => {
    const newCategories = filters.categories.includes(categorySlug)
      ? filters.categories.filter(c => c !== categorySlug)
      : [...filters.categories, categorySlug]
    handleFilterChange('categories', newCategories)
  }

  const handlePriceRangeChange = (min: number, max: number) => {
    handleFilterChange('priceRange', { min, max })
  }

  const clearFilters = () => {
    const newFilters = {
      search: '',
      sort: 'newest',
      categories: [],
      inStock: true,
      priceRange: { min: 0, max: 100000000 },
    }
    setFilters(newFilters)
    updateURL(newFilters, 1)
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const hasActiveFilters = filters.search || filters.categories.length > 0 ||
    filters.priceRange.min > 0 || filters.priceRange.max < 100000000 ||
    !filters.inStock || filters.sort !== 'newest'

  const handleAddToCart = (product: Product, variant?: Product['variants'][0]) => {
    const price = variant?.price || product.price
    const image = product.images[0] || '/placeholder-product.jpg'

    addToCart({
      productId: product.id,
      variantId: variant?.id,
      name: product.name,
      slug: product.slug,
      price,
      compareAtPrice: variant?.price ? product.price : product.compareAtPrice || undefined,
      image,
      quantity: 1,
      variantName: variant?.name,
      variantAttributes: variant?.attributes,
      stock: variant?.quantity || 100,
    })
  }

  const handleToggleWishlist = (product: Product) => {
    toggleWishlist({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image: product.images[0] || '/placeholder-product.jpg',
    })
  }

  if (loading && products.length === 0) {
    return (
      <div className="container py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="aspect-square bg-gray-200" />
              <CardContent className="p-4 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
                <div className="h-6 bg-gray-200 rounded w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container py-6 md:py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Produk</h1>
              <p className="text-gray-500 mt-1">
                {pagination.total} produk ditemukan
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="outline"
                size="sm"
                className="hidden sm:flex items-center gap-2"
                onClick={() => setMobileFilterOpen(true)}
              >
                <Filter className="h-4 w-4" />
                Filter
                {hasActiveFilters && (
                  <span className="bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded-full">
                    {filters.categories.length + (filters.priceRange.min > 0 ? 1 : 0) + (filters.priceRange.max < 100000000 ? 1 : 0) + (!filters.inStock ? 1 : 0)}
                  </span>
                )}
              </Button>
              <div className="flex items-center gap-2">
                <label htmlFor="sort" className="sr-only">Urutkan</label>
                <select
                  id="sort"
                  value={filters.sort}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="h-10 px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-1 border border-gray-300 rounded-lg overflow-hidden">
                {viewModes.map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={cn(
                      'p-2 transition-colors',
                      viewMode === mode
                        ? 'bg-primary text-white'
                        : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                    )}
                    aria-label={mode === 'grid' ? 'Tampilan grid' : 'Tampilan daftar'}
                    aria-pressed={viewMode === mode}
                  >
                    {mode === 'grid' ? (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-6 md:py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className={cn(
            'lg:w-64 flex-shrink-0',
            mobileFilterOpen ? 'fixed inset-0 z-50 lg:static' : 'hidden lg:block'
          )}>
            {mobileFilterOpen && (
              <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setMobileFilterOpen(false)} />
            )}
            <div className={cn(
              'bg-white rounded-lg border border-gray-200 p-4 lg:p-6',
              mobileFilterOpen && 'fixed top-16 left-4 right-4 max-h-[calc(100vh-6rem)] overflow-y-auto lg:static lg:max-h-none'
            )}>
              <div className="flex items-center justify-between mb-4 lg:hidden">
                <h3 className="font-semibold text-gray-900">Filter</h3>
                <button onClick={() => setMobileFilterOpen(false)} className="text-gray-500 hover:text-gray-900">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {hasActiveFilters && (
                <Button variant="ghost" size="sm" className="w-full mb-4" onClick={clearFilters}>
                  <X className="h-4 w-4 mr-1" />
                  Hapus Semua Filter
                </Button>
              )}

              {/* Search */}
              <div className="mb-6">
                <label htmlFor="filter-search" className="block text-sm font-medium text-gray-700 mb-2">
                  Cari Produk
                </label>
                <Input
                  id="filter-search"
                  type="search"
                  placeholder="Cari nama produk..."
                  value={filters.search}
                  onChange={(e) => {
                    const debouncedSearch = debounce((val: string) => {
                      handleFilterChange('search', val)
                    }, 300)
                    debouncedSearch(e.target.value)
                  }}
                />
              </div>

              {/* Categories */}
              {filterData?.categories && filterData.categories.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-medium text-gray-900 mb-3">Kategori</h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {filterData.categories.map((category) => (
                      <label key={category.id} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filters.categories.includes(category.slug)}
                          onChange={() => handleCategoryToggle(category.slug)}
                          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <span className="text-sm text-gray-700">{category.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Price Range */}
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Harga</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <input
                      type="number"
                      value={filters.priceRange.min}
                      onChange={(e) => handlePriceRangeChange(parseInt(e.target.value) || 0, filters.priceRange.max)}
                      className="w-1/2 px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Min"
                      min="0"
                    />
                    <span className="text-gray-400">-</span>
                    <input
                      type="number"
                      value={filters.priceRange.max === 100000000 ? '' : filters.priceRange.max}
                      onChange={(e) => handlePriceRangeChange(filters.priceRange.min, parseInt(e.target.value) || 100000000)}
                      className="w-1/2 px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Max"
                      min="0"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>Rp 0</span>
                    <span className="flex-1 h-1 bg-gray-200 rounded" />
                    <span>Rp {formatCurrency(filterData?.priceRange.max || 100000000)}</span>
                  </div>
                </div>
              </div>

              {/* In Stock */}
              <div className="mb-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.inStock}
                    onChange={() => handleFilterChange('inStock', !filters.inStock)}
                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <span className="text-sm text-gray-700">Hanya yang tersedia</span>
                </label>
              </div>
            </div>
          </aside>

          {/* Products Grid */}
          <main className="flex-1 min-w-0">
            {products.length === 0 ? (
              <div className="text-center py-16">
                <ShoppingBag className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Tidak ada produk ditemukan</h3>
                <p className="text-gray-500 mb-6">Coba ubah filter atau kata kunci pencarian Anda</p>
                <Button variant="outline" onClick={clearFilters}>
                  <X className="h-4 w-4 mr-1" />
                  Reset Filter
                </Button>
              </div>
            ) : (
              <>
                <div
                  className={cn(
                    'grid gap-6',
                    viewMode === 'grid'
                      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                      : 'grid-cols-1'
                  )}
                  role="list"
                  aria-label="Daftar produk"
                >
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      viewMode={viewMode}
                      onAddToCart={handleAddToCart}
                      onToggleWishlist={handleToggleWishlist}
                      isInWishlist={isInWishlist(product.id)}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <nav className="mt-8 flex items-center justify-center gap-1" aria-label="Pagination">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateURL(filters, pagination.page - 1)}
                      disabled={pagination.page === 1}
                      aria-label="Halaman sebelumnya"
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    </Button>

                    {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                      let pageNum: number
                      if (pagination.totalPages <= 5) {
                        pageNum = i + 1
                      } else if (pagination.page <= 3) {
                        pageNum = i + 1
                      } else if (pagination.page >= pagination.totalPages - 2) {
                        pageNum = pagination.totalPages - 4 + i
                      } else {
                        pageNum = pagination.page - 2 + i
                      }
                      return (
                        <Button
                          key={pageNum}
                          variant={pagination.page === pageNum ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => updateURL(filters, pageNum)}
                          aria-label={`Halaman ${pageNum}`}
                          aria-current={pagination.page === pageNum ? 'page' : undefined}
                        >
                          {pageNum}
                        </Button>
                      )
                    })}

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateURL(filters, pagination.page + 1)}
                      disabled={pagination.page === pagination.totalPages}
                      aria-label="Halaman selanjutnya"
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                    </Button>
                  </nav>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

function ProductCard({
  product,
  viewMode,
  onAddToCart,
  onToggleWishlist,
  isInWishlist
}: {
  product: Product
  viewMode: 'grid' | 'list'
  onAddToCart: (product: Product, variant?: Product['variants'][0]) => void
  onToggleWishlist: (product: Product) => void
  isInWishlist: boolean
}) {
  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0

  const defaultVariant = product.variants[0]

  if (viewMode === 'list') {
    return (
      <Card className="flex flex-row gap-4 p-4" role="listitem">
        <Link href={`/products/${product.slug}`} className="relative w-32 h-32 flex-shrink-0 overflow-hidden rounded-lg bg-gray-50" aria-label={product.name}>
          <img src={product.images[0] || '/placeholder-product.jpg'} alt="" className="w-full h-full object-cover" loading="lazy" />
          {discount > 0 && (
            <span className="absolute top-2 left-2 px-1.5 py-0.5 text-xs font-semibold text-white rounded bg-destructive">
              -{discount}%
            </span>
          )}
        </Link>
        <div className="flex-1 flex flex-col justify-between min-w-0">
          <div>
            <Link href={`/products/${product.slug}`}>
              <h3 className="font-medium text-gray-900 line-clamp-1 hover:text-primary transition-colors">
                {product.name}
              </h3>
            </Link>
            <div className="mt-1 flex items-center gap-2 text-sm">
              <div className="flex items-center gap-1 text-yellow-500">
                <Star className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{product.rating}</span>
                <span className="text-gray-500">({product.reviewCount})</span>
              </div>
              <span className="text-gray-400">•</span>
              <span className="text-gray-500">{product.category.name}</span>
            </div>
          </div>
          <div className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-gray-900">{formatCurrency(product.price)}</span>
              {product.compareAtPrice && (
                <span className="text-sm text-gray-400 line-through">{formatCurrency(product.compareAtPrice)}</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => onToggleWishlist(product)} aria-label={isInWishlist ? 'Hapus dari wishlist' : 'Tambah ke wishlist'}>
                <Heart className={cn('h-5 w-5', isInWishlist ? 'fill-current text-red-500' : 'text-gray-400')} />
              </Button>
              <Button size="sm" onClick={() => onAddToCart(product, defaultVariant)}>
                <ShoppingBag className="h-4 w-4 mr-1" />
                Beli
              </Button>
            </div>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className="group h-full flex flex-col overflow-hidden" role="listitem">
      <Link href={`/products/${product.slug}`} className="relative aspect-square overflow-hidden bg-gray-50" aria-label={product.name}>
        <img
          src={product.images[0] || '/placeholder-product.jpg'}
          alt=""
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {(product.badge || discount > 0) && (
          <div className="absolute top-2 left-2 right-2 flex gap-1">
            {product.badge && (
              <span className="px-2 py-1 text-xs font-semibold text-white rounded-full bg-primary">
                {product.badge}
              </span>
            )}
            {discount > 0 && (
              <span className="px-2 py-1 text-xs font-semibold text-white rounded-full bg-destructive">
                -{discount}%
              </span>
            )}
          </div>
        )}
        <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="secondary"
            size="icon"
            className="bg-white shadow-md"
            onClick={(e) => { e.preventDefault(); onToggleWishlist(product) }}
            aria-label={isInWishlist ? 'Hapus dari wishlist' : 'Tambah ke wishlist'}
          >
            <Heart className={cn('h-5 w-5', isInWishlist ? 'fill-current text-red-500' : 'text-gray-700')} />
          </Button>
        </div>
      </Link>
      <CardContent className="flex-1 flex flex-col p-4">
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-medium text-gray-900 line-clamp-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        <div className="mt-2 flex items-center gap-2">
          <div className="flex items-center gap-1 text-yellow-500">
            <Star className="h-4 w-4 fill-current" aria-hidden="true" />
            <span className="text-sm font-medium">{product.rating}</span>
            <span className="text-sm text-gray-500">({product.reviewCount})</span>
          </div>
        </div>
        <div className="mt-auto flex items-center gap-2">
          <span className="text-lg font-bold text-gray-900">{formatCurrency(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-sm text-gray-400 line-through">{formatCurrency(product.compareAtPrice)}</span>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button className="w-full" size="sm" onClick={() => onAddToCart(product, defaultVariant)}>
          <ShoppingBag className="h-4 w-4 mr-1" />
          Tambah ke Keranjang
        </Button>
      </CardFooter>
    </Card>
  )
}

import Link from 'next/link'