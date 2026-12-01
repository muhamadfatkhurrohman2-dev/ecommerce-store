import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    const { id } = await params

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if address exists and belongs to user
    const existingAddress = await prisma.address.findFirst({
      where: { id, userId: session.user.id },
    })

    if (!existingAddress) {
      return NextResponse.json(
        { error: 'Alamat tidak ditemukan' },
        { status: 404 }
      )
    }

    const body = await request.json()
    const {
      label,
      recipientName,
      phone,
      province,
      city,
      district,
      village,
      detail,
      postalCode,
      isDefault,
    } = body

    // Validation
    if (!label || !recipientName || !phone || !province || !city || !detail || !postalCode) {
      return NextResponse.json(
        { error: 'Semua field wajib diisi' },
        { status: 400 }
      )
    }

    // If this is set as default, unset other default addresses
    if (isDefault && !existingAddress.isDefault) {
      await prisma.address.updateMany({
        where: { userId: session.user.id, isDefault: true },
        data: { isDefault: false },
      })
    }

    // If unsetting default and this was the only default, make another one default
    if (!isDefault && existingAddress.isDefault) {
      const otherAddress = await prisma.address.findFirst({
        where: { userId: session.user.id, id: { not: id } },
        orderBy: { createdAt: 'desc' },
      })
      if (otherAddress) {
        await prisma.address.update({
          where: { id: otherAddress.id },
          data: { isDefault: true },
        })
      }
    }

    // Split detail into addressLine1 and addressLine2
    const detailParts = detail.split(',').map((d: string) => d.trim())
    const addressLine1 = detailParts[0] || detail
    const addressLine2 = detailParts.slice(1).join(', ') || null

    const address = await prisma.address.update({
      where: { id },
      data: {
        name: label,
        phone,
        addressLine1,
        addressLine2,
        city,
        state: province,
        postalCode,
        isDefault,
      },
    })

    // Transform response
    const transformedAddress = {
      id: address.id,
      label: address.name,
      recipientName: address.name,
      phone: address.phone,
      province: address.state,
      city: address.city,
      district: '',
      village: '',
      detail: address.addressLine1 + (address.addressLine2 ? ', ' + address.addressLine2 : ''),
      postalCode: address.postalCode,
      isDefault: address.isDefault,
    }

    return NextResponse.json({ address: transformedAddress })
  } catch (error) {
    console.error('Error updating address:', error)
    return NextResponse.json(
      { error: 'Gagal memperbarui alamat' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    const { id } = await params

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if address exists and belongs to user
    const existingAddress = await prisma.address.findFirst({
      where: { id, userId: session.user.id },
    })

    if (!existingAddress) {
      return NextResponse.json(
        { error: 'Alamat tidak ditemukan' },
        { status: 404 }
      )
    }

    const wasDefault = existingAddress.isDefault

    // Delete address
    await prisma.address.delete({ where: { id } })

    // If deleted address was default, make another one default
    if (wasDefault) {
      const otherAddress = await prisma.address.findFirst({
        where: { userId: session.user.id },
        orderBy: { createdAt: 'desc' },
      })
      if (otherAddress) {
        await prisma.address.update({
          where: { id: otherAddress.id },
          data: { isDefault: true },
        })
      }
    }

    return NextResponse.json({ message: 'Alamat berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting address:', error)
    return NextResponse.json(
      { error: 'Gagal menghapus alamat' },
      { status: 500 }
    )
  }
}