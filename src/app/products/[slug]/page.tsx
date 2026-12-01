'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Star, Heart, ShoppingBag, Truck, Shield, RotateCcw, Minus, Plus, Share2, MapPin, Clock, CheckCircle, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { cn, formatCurrency, generateSlug } from '@/lib/utils'
import { useCartStore, useWishlistStore } from '@/lib/store'
import { toast } from '@/hooks/use-toast'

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
  category: { id: string; name: string; slug: string }
  brand: { id: string; name: string; slug: string } | null
  variants: Array<{
    id: string
    name: string
    sku: string
    price: number
    compareAtPrice: number | null
    attributes: Record<string, string>
    quantity: number
    images: string[]
    isDefault: boolean
  }>
  attributes: Array<{ name: string; values: string[] }>
  specifications: Array<{ name: string; value: string }>
  reviews: Array<{
    id: string
    rating: number
    title: string
    content: string
    user: { name: string; image: string | null }
    createdAt: string
    isVerified: boolean
  }>
  relatedProducts: Array<{
    id: string
    name: string
    slug: string
    price: number
    compareAtPrice: number | null
    image: string
    rating: number
  }>
  isActive: boolean
  isFeatured: boolean
  badge: string | null
}

interface ProductPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function ProductPage({ params, searchParams }: ProductPageProps) {
  const { slug } = await params
  const search = await searchParams
  const initialVariant = typeof search.variant === 'string' ? search.variant : undefined

  // Fetch product data server-side
  const product = await fetchProduct(slug)

  if (!product || !product.isActive) {
    return <ProductNotFound />
  }

  return <ProductDetail product={product} initialVariantId={initialVariant} />
}

async function fetchProduct(slug: string): Promise<Product | null> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/products/${slug}`, {
      next: { revalidate: 60 },
      headers: { 'Content-Type': 'application/json' },
    })
    if (!response.ok) return null
    return response.json()
  } catch {
    return null
  }
}

function ProductNotFound() {
  return (
    <div className="container py-16 text-center">
      <div className="max-w-md mx-auto">
        <ShoppingBag className="mx-auto h-16 w-16 text-gray-300 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Produk Tidak Ditemukan</h1>
        <p className="text-gray-500 mb-6">Maaf, produk yang Anda cari tidak tersedia atau telah dihapus.</p>
        <Button asChild>
          <Link href="/products">Kembali ke Daftar Produk</Link>
        </Button>
      </div>
    </div>
  )
}

function ProductDetail({ product, initialVariantId }: { product: Product; initialVariantId?: string }) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [selectedVariant, setSelectedVariant] = useState<Product['variants'][0] | null>(null)
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string>>({})
  const [imageZoom, setImageZoom] = useState(false)
  const [showReviewDialog, setShowReviewDialog] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const { addItem: addToCart } = useCartStore()
  const { addItem: addToWishlist, isInWishlist, toggleItem: toggleWishlist } = useWishlistStore()

  // Initialize selected variant
  useEffect(() => {
    if (initialVariantId) {
      const variant = product.variants.find(v => v.id === initialVariantId)
      if (variant) {
        setSelectedVariant(variant)
        setSelectedAttributes(variant.attributes)
      }
    } else if (product.variants.length > 0) {
      const defaultVariant = product.variants.find(v => v.isDefault) || product.variants[0]
      setSelectedVariant(defaultVariant)
      setSelectedAttributes(defaultVariant.attributes)
    }
  }, [product.variants, initialVariantId])

  // Update selected variant when attributes change
  useEffect(() => {
    if (product.variants.length > 0) {
      const matchingVariant = product.variants.find(v =>
        Object.entries(selectedAttributes).every(([key, value]) => v.attributes[key] === value)
      )
      if (matchingVariant) {
        setSelectedVariant(matchingVariant)
      }
    }
  }, [selectedAttributes, product.variants])

  const currentPrice = selectedVariant?.price || product.price
  const currentCompareAtPrice = selectedVariant?.compareAtPrice || product.compareAtPrice
  const currentImages = selectedVariant?.images.length > 0 ? selectedVariant.images : product.images
  const currentStock = selectedVariant?.quantity || 100
  const discount = currentCompareAtPrice
    ? Math.round(((currentCompareAtPrice - currentPrice) / currentCompareAtPrice) * 100)
    : 0

  const handleAddToCart = async () => {
    if (!selectedVariant && product.variants.length > 0) {
      toast({ title: 'Pilih varian', description: 'Silakan pilih varian produk terlebih dahulu', variant: 'destructive' })
      return
    }

    setIsLoading(true)
    try {
      addToCart({
        productId: product.id,
        variantId: selectedVariant?.id,
        name: product.name,
        slug: product.slug,
        price: currentPrice,
        compareAtPrice: currentCompareAtPrice || undefined,
        image: currentImages[0] || '/placeholder-product.jpg',
        quantity,
        variantName: selectedVariant?.name,
        variantAttributes: selectedVariant?.attributes,
        stock: currentStock,
      })
      toast({ title: 'Ditambahkan ke keranjang', description: `${product.name} telah ditambahkan`, variant: 'success' })
    } catch {
      toast({ title: 'Gagal menambahkan', description: 'Terjadi kesalahan, silakan coba lagi', variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleBuyNow = async () => {
    await handleAddToCart()
    if (!isLoading) {
      window.location.href = '/checkout'
    }
  }

  const handleAttributeChange = (attributeName: string, value: string) => {
    setSelectedAttributes(prev => ({ ...prev, [attributeName]: value }))
  }

  const availableValuesForAttribute = (attributeName: string) => {
    const otherAttributes = Object.entries(selectedAttributes).filter(([k]) => k !== attributeName)
    return product.variants
      .filter(v => otherAttributes.every(([k, val]) => v.attributes[k] === val))
      .map(v => v.attributes[attributeName])
      .filter(Boolean)
  }

  const isAttributeValueAvailable = (attributeName: string, value: string) => {
    return availableValuesForAttribute(attributeName).includes(value)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <nav className="bg-white border-b border-gray-200 py-3" aria-label="Breadcrumb">
        <div className="container flex items-center gap-2 text-sm">
          <Link href="/" className="text-gray-500 hover:text-gray-900">Beranda</Link>
          <ChevronRight className="h-4 w-4 text-gray-400" aria-hidden="true" />
          <Link href="/products" className="text-gray-500 hover:text-gray-900">Produk</Link>
          <ChevronRight className="h-4 w-4 text-gray-400" aria-hidden="true" />
          <Link href={`/products?category=${product.category.slug}`} className="text-gray-500 hover:text-gray-900">
            {product.category.name}
          </Link>
          <ChevronRight className="h-4 w-4 text-gray-400" aria-hidden="true" />
          <span className="text-gray-900 truncate max-w-[200px]" aria-current="page">{product.name}</span>
        </div>
      </nav>

      <div className="container py-6 md:py-8">
        {/* Main Product Area */}
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Product Gallery */}
          <div className="lg:col-span-7">
            {/* Main Image */}
            <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-50 mb-3">
              <Dialog>
                <DialogTrigger asChild>
                  <button
                    className="w-full h-full focus:outline-none"
                    onClick={() => setImageZoom(true)}
                    aria-label="Perbesar gambar"
                  >
                    <img
                      src={currentImages[selectedImageIndex] || '/placeholder-product.jpg'}
                      alt={product.name}
                      className="w-full h-full object-cover transition-opacity duration-300"
                      loading="eager"
                    />
                    {discount > 0 && (
                      <span className="absolute top-3 left-3 px-2 py-1 text-xs font-semibold text-white rounded-full bg-destructive">
                        -{discount}%
                      </span>
                    )}
                    {product.badge && (
                      <span className="absolute top-3 right-3 px-2 py-1 text-xs font-semibold text-white rounded-full bg-primary">
                        {product.badge}
                      </span>
                    )}
                  </button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl p-0" open={imageZoom} onOpenChange={setImageZoom}>
                  <button
                    className="absolute top-4 right-4 z-10 p-2 bg-white/90 rounded-full shadow-lg hover:bg-white"
                    onClick={() => setImageZoom(false)}
                    aria-label="Tutup zoom"
                  >
                    <X className="h-5 w-5" />
                  </button>
                  <div className="relative aspect-square">
                    <img
                      src={currentImages[selectedImageIndex] || '/placeholder-product.jpg'}
                      alt={product.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex justify-center gap-2 mt-4 pb-4">
                    {currentImages.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImageIndex(idx)}
                        className={cn(
                          'w-16 h-16 rounded overflow-hidden border-2 transition-colors',
                          selectedImageIndex === idx ? 'border-primary' : 'border-transparent hover:border-gray-300'
                        )}
                        aria-label={`Gambar ${idx + 1}`}
                        aria-current={selectedImageIndex === idx ? 'true' : 'false'}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Thumbnails */}
            {currentImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {currentImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={cn(
                      'flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all',
                      selectedImageIndex === idx ? 'border-primary' : 'border-transparent hover:border-gray-300'
                    )}
                    aria-label={`Gambar ${idx + 1}`}
                    aria-current={selectedImageIndex === idx ? 'true' : 'false'}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 space-y-4">
              {/* Category & Brand */}
              <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
                <Link href={`/products?category=${product.category.slug}`} className="hover:text-primary transition-colors">
                  {product.category.name}
                </Link>
                {product.brand && (
                  <>
                    <span aria-hidden="true">/</span>
                    <Link href={`/products?brand=${product.brand.slug}`} className="hover:text-primary transition-colors font-medium">
                      {product.brand.name}
                    </Link>
                  </>
                )}
              </div>

              {/* Title & Rating */}
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" aria-hidden="true" />
                    <span className="font-semibold">{product.rating.toFixed(1)}</span>
                    <span className="text-gray-500">({product.reviewCount} ulasan)</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-500 hover:text-primary"
                    onClick={() => setShowReviewDialog(true)}
                  >
                    Tulis Ulasan
                  </Button>
                </div>
              </div>

              {/* Price */}
              <div className="border-t border-b border-gray-200 py-4">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-gray-900">{formatCurrency(currentPrice)}</span>
                  {currentCompareAtPrice && (
                    <span className="text-xl text-gray-400 line-through">{formatCurrency(currentCompareAtPrice)}</span>
                  )}
                  {discount > 0 && (
                    <span className="px-2 py-1 text-sm font-semibold text-white rounded-full bg-destructive">
                      Hemat {discount}%
                    </span>
                  )}
                </div>
                {product.shortDesc && (
                  <p className="mt-2 text-gray-600">{product.shortDesc}</p>
                )}
              </div>

              {/* Variant Selection */}
              {product.variants.length > 0 && product.attributes.length > 0 && (
                <div className="space-y-4">
                  {product.attributes.map((attribute) => (
                    <div key={attribute.name}>
                      <label className="block text-sm font-medium text-gray-700 mb-2">{attribute.name}</label>
                      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={attribute.name}>
                        {attribute.values.map((value) => (
                          <button
                            key={value}
                            onClick={() => handleAttributeChange(attribute.name, value)}
                            disabled={!isAttributeValueAvailable(attribute.name, value)}
                            className={cn(
                              'px-3 py-2 text-sm font-medium rounded-lg border transition-all min-w-[80px]',
                              selectedAttributes[attribute.name] === value
                                ? 'border-primary bg-primary text-white'
                                : isAttributeValueAvailable(attribute.name, value)
                                  ? 'border-gray-300 bg-white hover:border-primary hover:text-primary'
                                  : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed line-through'
                            )}
                            aria-pressed={selectedAttributes[attribute.name] === value}
                            aria-disabled={!isAttributeValueAvailable(attribute.name, value)}
                          >
                            {value}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Quantity Selector */}
              <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-2">Jumlah</label>
                <div className="flex items-center gap-2">
                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                      className="p-3 text-gray-500 hover:text-gray-900 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label="Kurangi jumlah"
                    >
                      <Minus className="h-5 w-5" />
                    </button>
                    <input
                      id="quantity"
                      type="number"
                      value={quantity}
                      onChange={(e) => {
                        const val = Math.max(1, Math.min(currentStock, parseInt(e.target.value) || 1))
                        setQuantity(val)
                      }}
                      className="w-16 text-center border-x border-gray-300 focus:outline-none"
                      min="1"
                      max={currentStock}
                      aria-label="Jumlah produk"
                    />
                    <button
                      onClick={() => setQuantity(Math.min(currentStock, quantity + 1))}
                      disabled={quantity >= currentStock}
                      className="p-3 text-gray-500 hover:text-gray-900 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label="Tambah jumlah"
                    >
                      <Plus className="h-5 w-5" />
                    </button>
                  </div>
                  <span className="text-sm text-gray-500">Stok: {currentStock}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <Button
                  className="flex-1"
                  size="lg"
                  onClick={handleAddToCart}
                  disabled={isLoading || (product.variants.length > 0 && !selectedVariant)}
                >
                  <ShoppingBag className="h-5 w-5 mr-2" />
                  {isLoading ? 'Menambahkan...' : 'Tambah ke Keranjang'}
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  className="flex-1"
                  onClick={handleBuyNow}
                  disabled={isLoading || (product.variants.length > 0 && !selectedVariant)}
                >
                  Beli Sekarang
                </Button>
              </div>

              {/* Wishlist & Share */}
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-12 h-12"
                  onClick={() => toggleWishlist({
                    productId: product.id,
                    name: product.name,
                    slug: product.slug,
                    price: currentPrice,
                    image: currentImages[0] || '/placeholder-product.jpg',
                  })}
                  aria-label={isInWishlist(product.id) ? 'Hapus dari wishlist' : 'Tambah ke wishlist'}
                >
                  <Heart className={cn('h-6 w-6', isInWishlist(product.id) ? 'fill-current text-red-500' : 'text-gray-400')} />
                </Button>
                <Button variant="ghost" size="icon" className="w-12 h-12" aria-label="Bagikan produk">
                  <Share2 className="h-6 w-6 text-gray-400" />
                </Button>
              </div>

              {/* Benefits */}
              <div className="border-t border-gray-200 pt-4 space-y-3">
                {[
                  { icon: Truck, title: 'Gratis Ongkir', desc: 'Min. belanja Rp 50.000' },
                  { icon: Shield, title: 'Garansi Resmi', desc: '100% original bergaransi' },
                  { icon: RotateCcw, title: 'Retur 30 Hari', desc: 'Mudah & gratis biaya retur' },
                  { icon: MapPin, title: 'COD Tersedia', desc: 'Bayar di tempat di area tertentu' },
                ].map((benefit) => (
                  <div key={benefit.title} className="flex items-start gap-3">
                    <div className="flex-shrink-0 p-2 bg-primary-50 rounded-lg">
                      <benefit.icon className="h-5 w-5 text-primary-600" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{benefit.title}</p>
                      <p className="text-sm text-gray-500">{benefit.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Description & Specifications Tabs */}
        <div className="mt-12">
          <ProductTabs product={product} selectedVariant={selectedVariant} />
        </div>

        {/* Related Products */}
        {product.relatedProducts.length > 0 && (
          <section className="mt-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Produk Serupa</h2>
              <Button asChild variant="ghost">
                <Link href="/products">Lihat Semua <ChevronRight className="h-4 w-4 ml-1" /></Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {product.relatedProducts.map((related) => (
                <RelatedProductCard key={related.id} product={related} />
              ))}
            </div>
          </section>
        )}

        {/* Reviews Dialog */}
        <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Ulasan untuk {product.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 mt-4">
              {product.reviews.length > 0 ? (
                product.reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">Belum ada ulasan untuk produk ini.</div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}

function ProductTabs({ product, selectedVariant }: { product: Product; selectedVariant: Product['variants'][0] | null }) {
  const [activeTab, setActiveTab] = useState<'description' | 'specifications' | 'reviews'>('description')

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
      <nav className="flex border-b border-gray-200 bg-gray-50" aria-label="Tabs produk">
        {[
          { id: 'description', label: 'Deskripsi', icon: null },
          { id: 'specifications', label: 'Spesifikasi', icon: null },
          { id: 'reviews', label: `Ulasan (${product.reviewCount})`, icon: Star },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={cn(
              'flex-1 py-4 px-6 text-sm font-medium transition-colors relative',
              activeTab === tab.id
                ? 'text-primary bg-white border-b-2 border-primary -mb-px'
                : 'text-gray-500 hover:text-gray-900'
            )}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
          >
            {tab.icon && <tab.icon className="h-4 w-4 mr-2" aria-hidden="true" />}
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="p-6 md:p-8">
        {activeTab === 'description' && (
          <div id="panel-description" role="tabpanel" className="prose prose-gray max-w-none">
            <div className="whitespace-pre-wrap">{product.description}</div>
          </div>
        )}

        {activeTab === 'specifications' && (
          <div id="panel-specifications" role="tabpanel">
            {product.specifications.length > 0 ? (
              <dl className="divide-y divide-gray-200">
                {product.specifications.map((spec, idx) => (
                  <div key={idx} className="py-4 flex flex-col sm:flex-row gap-4">
                    <dt className="font-medium text-gray-900 sm:w-1/3">{spec.name}</dt>
                    <dd className="text-gray-600">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-gray-500">Tidak ada spesifikasi tersedia.</p>
            )}
            {selectedVariant && selectedVariant.attributes && Object.keys(selectedVariant.attributes).length > 0 && (
              <div className="mt-8 pt-8 border-t border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-4">Detail Varian Terpilih</h3>
                <dl className="divide-y divide-gray-200">
                  {Object.entries(selectedVariant.attributes).map(([key, value], idx) => (
                    <div key={idx} className="py-3 flex flex-col sm:flex-row gap-4">
                      <dt className="font-medium text-gray-900 sm:w-1/3">{key}</dt>
                      <dd className="text-gray-600">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div id="panel-reviews" role="tabpanel">
            <div className="space-y-6">
              {product.reviews.length > 0 ? (
                product.reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Star className="mx-auto h-12 w-12 text-gray-300 mb-4" aria-hidden="true" />
                  <p className="text-lg">Belum ada ulasan</p>
                  <p className="mt-1">Jadilah orang pertama yang menulis ulasan untuk produk ini.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function ReviewCard({ review }: { review: Product['reviews'][0] }) {
  return (
    <div className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
          {review.user.image ? (
            <img src={review.user.image} alt="" className="w-10 h-10 rounded-full" />
          ) : (
            <span className="text-primary-600 font-semibold">
              {review.user.name.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">{review.user.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex items-center gap-1 text-yellow-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" style={{ opacity: i < review.rating ? 1 : 0.3 }} />
                  ))}
                </div>
                {review.isVerified && (
                  <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" /> Pembeli terverifikasi
                  </span>
                )}
              </div>
            </div>
            <time className="text-sm text-gray-500 whitespace-nowrap">
              {new Date(review.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </time>
          </div>
          {review.title && <h4 className="font-medium text-gray-900 mt-2">{review.title}</h4>}
          <p className="text-gray-600 mt-1 whitespace-pre-wrap">{review.content}</p>
        </div>
      </div>
    </div>
  )
}

function RelatedProductCard({ product }: { product: Product['relatedProducts'][0] }) {
  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0

  const { addItem: addToCart } = useCartStore()
  const { isInWishlist, toggleItem: toggleWishlist } = useWishlistStore()

  return (
    <Card className="group h-full flex flex-col overflow-hidden">
      <Link href={`/products/${product.slug}`} className="relative aspect-square overflow-hidden bg-gray-50" aria-label={product.name}>
        <img src={product.image} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
        {discount > 0 && (
          <span className="absolute top-2 left-2 px-1.5 py-0.5 text-xs font-semibold text-white rounded bg-destructive">
            -{discount}%
          </span>
        )}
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
          </div>
        </div>
        <div className="mt-auto flex items-center gap-2">
          <span className="text-lg font-bold text-gray-900">{formatCurrency(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-sm text-gray-400 line-through">{formatCurrency(product.compareAtPrice)}</span>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => toggleWishlist({
          productId: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          image: product.image,
        })} aria-label={isInWishlist(product.id) ? 'Hapus dari wishlist' : 'Tambah ke wishlist'}>
          <Heart className={cn('h-5 w-5', isInWishlist(product.id) ? 'fill-current text-red-500' : 'text-gray-400')} />
        </Button>
        <Button size="sm" onClick={() => addToCart({
          productId: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          compareAtPrice: product.compareAtPrice || undefined,
          image: product.image,
          quantity: 1,
          stock: 100,
        })}>
          <ShoppingBag className="h-4 w-4 mr-1" />
          Beli
        </Button>
      </CardFooter>
    </Card>
  )
}