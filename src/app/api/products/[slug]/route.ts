import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

    const product = await prisma.product.findUnique({
      where: { slug, isActive: true },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        variants: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            sku: true,
            price: true,
            compareAtPrice: true,
            attributes: true,
            quantity: true,
            images: true,
            isDefault: true,
          },
          orderBy: { isDefault: 'desc' },
        },
        images: { select: { url: true }, orderBy: { sortOrder: 'asc' } },
        attributes: {
          select: { name: true, values: true },
          orderBy: { name: 'asc' },
        },
        specifications: {
          select: { name: true, value: true },
          orderBy: { name: 'asc' },
        },
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: {
            user: { select: { name: true, image: true } },
          },
        },
      },
    })

    if (!product) {
      return NextResponse.json(
        { error: 'Produk tidak ditemukan' },
        { status: 404 }
      )
    }

    // Fetch related products (same category, excluding current)
    const relatedProducts = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        isActive: true,
        id: { not: product.id },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        compareAtPrice: true,
        rating: true,
        images: { select: { url: true }, take: 1, orderBy: { sortOrder: 'asc' } },
      },
      take: 8,
      orderBy: { orderCount: 'desc' },
    })

    // Format response
    const formattedProduct = {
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
      attributes: product.attributes,
      specifications: product.specifications,
      reviews: product.reviews.map(review => ({
        id: review.id,
        rating: review.rating,
        title: review.title,
        content: review.content,
        user: review.user,
        createdAt: review.createdAt.toISOString(),
        isVerified: review.isVerified,
      })),
      relatedProducts: relatedProducts.map(p => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        image: p.images[0]?.url || '/placeholder-product.jpg',
        rating: p.rating,
      })),
      isActive: product.isActive,
      isFeatured: product.isFeatured,
      badge: product.badge,
    }

    return NextResponse.json(formattedProduct)
  } catch (error) {
    console.error('Error fetching product:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil detail produk' },
      { status: 500 }
    )
  }
}