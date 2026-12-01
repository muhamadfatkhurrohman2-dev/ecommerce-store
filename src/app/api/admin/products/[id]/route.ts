import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const productUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().optional(),
  shortDesc: z.string().optional(),
  price: z.number().positive().optional(),
  compareAtPrice: z.number().optional().nullable(),
  quantity: z.number().int().min(0).optional(),
  categoryId: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  images: z.array(z.string().url()).optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'MANAGER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: { select: { name: true } },
        images: { select: { url: true }, orderBy: { sortOrder: 'asc' } },
        variants: { select: { id: true, name: true, price: true, quantity: true } },
      },
    })

    if (!product) {
      return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 })
    }

    return NextResponse.json({
      ...product,
      images: product.images.map(i => i.url),
    })
  } catch (error) {
    console.error('Admin product GET error:', error)
    return NextResponse.json({ error: 'Gagal memuat produk' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'MANAGER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const validated = productUpdateSchema.parse(body)

    // Check if product exists
    const existing = await prisma.product.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 })
    }

    // Check slug uniqueness if changing
    if (validated.slug && validated.slug !== existing.slug) {
      const slugExists = await prisma.product.findUnique({ where: { slug: validated.slug } })
      if (slugExists) {
        return NextResponse.json({ error: 'Slug sudah digunakan' }, { status: 400 })
      }
    }

    // Handle images update
    let imagesUpdate: any = undefined
    if (validated.images !== undefined) {
      imagesUpdate = {
        deleteMany: {},
        create: validated.images.map((url, index) => ({ url, sortOrder: index })),
      }
    }

    const product = await prisma.product.update({
      where: { id },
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
        images: imagesUpdate,
      },
      include: {
        category: { select: { name: true } },
        images: { select: { url: true }, orderBy: { sortOrder: 'asc' } },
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
    console.error('Admin product PUT error:', error)
    return NextResponse.json({ error: 'Gagal memperbarui produk' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const existing = await prisma.product.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 })
    }

    await prisma.product.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Admin product DELETE error:', error)
    return NextResponse.json({ error: 'Gagal menghapus produk' }, { status: 500 })
  }
}