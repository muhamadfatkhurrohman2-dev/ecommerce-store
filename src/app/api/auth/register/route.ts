import { NextRequest, NextResponse } from 'next/server'
import { hash } from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { generateSlug } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, password, phone, newsletter } = body

    // Validation
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Nama, email, dan kata sandi wajib diisi' },
        { status: 400 }
      )
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Kata sandi minimal 8 karakter' },
        { status: 400 }
      )
    }

    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
      return NextResponse.json(
        { error: 'Kata sandi harus mengandung huruf besar, huruf kecil, dan angka' },
        { status: 400 }
      )
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email sudah terdaftar' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await hash(password, 12)

    // Generate username from name
    let baseSlug = generateSlug(name)
    let username = baseSlug
    let counter = 1
    while (await prisma.user.findUnique({ where: { username } })) {
      username = `${baseSlug}-${counter}`
      counter++
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase(),
        password: hashedPassword,
        phone: phone || null,
        username,
        role: 'CUSTOMER',
        emailVerified: null, // Will be set when email is verified
        addresses: {
          create: phone ? [{
            label: 'Utama',
            recipientName: name.trim(),
            phone,
            province: '',
            city: '',
            district: '',
            village: '',
            detail: '',
            postalCode: '',
            isDefault: true,
          }] : [],
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        role: true,
        createdAt: true,
      },
    })

    // TODO: Send verification email
    // await sendVerificationEmail(user.email, user.id)

    return NextResponse.json({
      message: 'Pendaftaran berhasil',
      user,
    })
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { error: 'Gagal mendaftar, silakan coba lagi' },
      { status: 500 }
    )
  }
}