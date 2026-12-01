import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const productSchema = z.object({
  name: z.string().min(1, 'Nama produk wajib diisi'),
  slug: z.string().min(1, 'Slug wajib diisi').regex(/^[a-z0-9-]+$/, 'Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung'),
  description: z.string().optional(),
  shortDesc: z.string().optional(),
  price: z.number().positive('Harga harus lebih dari 0'),
  compareAtPrice: z.number().optional().nullable(),
  quantity: z.number().int().min(0, 'Stok tidak boleh negatif'),
  categoryId: z.string().min(1, 'Kategori wajib dipilih'),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  images: z.array(z.string().url('URL gambar tidak valid')).optional(),
})

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'MANAGER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || 'all'
    const categoryId = searchParams.get('category') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const skip = (page - 1) * limit

    const where: any = {}

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (status === 'active') {
      where.isActive = true
      where.quantity = { gt: 0 }
    } else if (status === 'inactive') {
      where.isActive = false
    } else if (status === 'out_of_stock') {
      where.quantity = 0
    }

    if (categoryId) {
      where.categoryId = categoryId
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: { select: { name: true } },
          images: { select: { url: true }, orderBy: { sortOrder: 'asc' }, take: 1 },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.product.count({ where }),
    ])

    return NextResponse.json({
      products: products.map(p => ({
        ...p,
        images: p.images.map(i => i.url),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Admin products GET error:', error)
    return NextResponse.json({ error: 'Gagal memuat produk' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'MANAGER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validated = productSchema.parse(body)

    // Check if slug already exists
    const existingSlug = await prisma.product.findUnique({ where: { slug: validated.slug } })
    if (existingSlug) {
      return NextResponse.json({ error: 'Slug sudah digunakan' }, { status: 400 })
    }

    const product = await prisma.product.create({
      data: {
        name: validated.name,
        slug: validated.slug,
        description: validated.description,
        shortDesc: validated.shortDesc,
        price: validated.price,
        compareAtPrice: validated.compareAtPrice,
        quantity: validated.quantity,
        categoryId: validated.categoryId,
        isActive: validated.isActive,
        isFeatured: validated.isFeatured,
        images: {
          create: validated.images?.map((url, index) => ({ url, sortOrder: index })) || [],
        },
      },
      include: {
        category: { select: { name: true } },
        images: { select: { url: true } },
      },
    })

    return NextResponse.json({
      ...product,
      images: product.images.map(i => i.url),
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Admin products POST error:', error)
    return NextResponse.json({ error: 'Gagal membuat produk' }, { status: 500 })
  }
}