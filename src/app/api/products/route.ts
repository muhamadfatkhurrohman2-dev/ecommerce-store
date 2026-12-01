import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // Pagination
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '20')))
    const skip = (page - 1) * limit

    // Filters
    const search = searchParams.get('search') || ''
    const sort = searchParams.get('sort') || 'newest'
    const inStock = searchParams.get('inStock') !== 'false'
    const categories = searchParams.get('categories')?.split(',').filter(Boolean) || []
    const minPrice = parseInt(searchParams.get('minPrice') || '0')
    const maxPrice = parseInt(searchParams.get('maxPrice') || '100000000')
    const brand = searchParams.get('brand')

    // Build where clause
    const where: any = {
      isActive: true,
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { shortDesc: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (categories.length > 0) {
      where.category = { slug: { in: categories } }
    }

    if (brand) {
      where.brand = { slug: brand }
    }

    if (inStock) {
      where.variants = { some: { quantity: { gt: 0 }, isActive: true } }
    }

    // Price filter on base price
    where.price = { gte: minPrice, lte: maxPrice }

    // Build orderBy
    let orderBy: any = { createdAt: 'desc' }
    switch (sort) {
      case 'price_asc':
        orderBy = { price: 'asc' }
        break
      case 'price_desc':
        orderBy = { price: 'desc' }
        break
      case 'rating':
        orderBy = { rating: 'desc' }
        break
      case 'popular':
        orderBy = { orderCount: 'desc' }
        break
      default:
        orderBy = { createdAt: 'desc' }
    }

    // Fetch products
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true, slug: true } },
          variants: {
            where: { isActive: true },
            select: {
              id: true,
              name: true,
              price: true,
              compareAtPrice: true,
              attributes: true,
              quantity: true,
              images: true,
              isDefault: true,
            },
            orderBy: { isDefault: 'desc' },
          },
          images: { select: { url: true }, orderBy: { sortOrder: 'asc' }, take: 1 },
        },
      }),
      prisma.product.count({ where }),
    ])

    // Fetch filter options
    const [filterCategories, priceRange, brands] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true, products: { some: { isActive: true } } },
        select: { id: true, name: true, slug: true },
        orderBy: { name: 'asc' },
      }),
      prisma.product.aggregate({
        where: { isActive: true },
        _min: { price: true },
        _max: { price: true },
      }),
      prisma.brand.findMany({
        where: { isActive: true, products: { some: { isActive: true } } },
        select: { name: true },
        distinct: ['name'],
        orderBy: { name: 'asc' },
      }),
    ])

    // Format response
    const formattedProducts = products.map(product => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      shortDesc: product.shortDesc,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      images: product.images.map(img => img.url),
      rating: product.rating,
      reviewCount: product.reviewCount,
      category: product.category,
      brand: product.brand,
      variants: product.variants,
      badge: product.badge,
      isActive: product.isActive,
      isFeatured: product.isFeatured,
    }))

    return NextResponse.json({
      products: formattedProducts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      filters: {
        categories: filterCategories,
        priceRange: {
          min: priceRange._min.price || 0,
          max: priceRange._max.price || 100000000,
        },
        brands: brands.map(b => b.name),
      },
    })
  } catch (error) {
    console.error('Error fetching products:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data produk' },
      { status: 500 }
    )
  }
}