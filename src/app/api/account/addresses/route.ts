import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const addresses = await prisma.address.findMany({
      where: { userId: session.user.id },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    })

    // Transform to match frontend expectations
    const transformedAddresses = addresses.map(addr => ({
      id: addr.id,
      label: addr.name,
      recipientName: addr.name,
      phone: addr.phone,
      province: addr.state,
      city: addr.city,
      district: '',
      village: '',
      detail: addr.addressLine1 + (addr.addressLine2 ? ', ' + addr.addressLine2 : ''),
      postalCode: addr.postalCode,
      isDefault: addr.isDefault,
    }))

    return NextResponse.json({ addresses: transformedAddresses })
  } catch (error) {
    console.error('Error fetching addresses:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil alamat' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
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
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: session.user.id, isDefault: true },
        data: { isDefault: false },
      })
    }

    // If this is the first address, make it default
    const addressCount = await prisma.address.count({ where: { userId: session.user.id } })
    const shouldBeDefault = isDefault || addressCount === 0

    // Split detail into addressLine1 and addressLine2
    const detailParts = detail.split(',').map((d: string) => d.trim())
    const addressLine1 = detailParts[0] || detail
    const addressLine2 = detailParts.slice(1).join(', ') || null

    const address = await prisma.address.create({
      data: {
        userId: session.user.id,
        name: label,
        phone,
        addressLine1,
        addressLine2,
        city,
        state: province,
        postalCode,
        country: 'Indonesia',
        isDefault: shouldBeDefault,
        type: 'SHIPPING',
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
    console.error('Error creating address:', error)
    return NextResponse.json(
      { error: 'Gagal menambahkan alamat' },
      { status: 500 }
    )
  }
}