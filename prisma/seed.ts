import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // 1. Create default settings
  console.log('📝 Creating default settings...')
  const settings = [
    // General
    { key: 'general.siteName', value: 'TokoKita', type: 'STRING', group: 'general', label: 'Nama Toko', description: 'Nama toko yang ditampilkan di header dan footer' },
    { key: 'general.siteDescription', value: 'Toko online terpercaya dengan produk berkualitas', type: 'STRING', group: 'general', label: 'Deskripsi Toko', description: 'Deskripsi singkat untuk SEO' },
    { key: 'general.currency', value: 'IDR', type: 'STRING', group: 'general', label: 'Mata Uang', description: 'Mata uang default' },
    { key: 'general.locale', value: 'id-ID', type: 'STRING', group: 'general', label: 'Locale', description: 'Locale default' },

    // Payment - Midtrans
    { key: 'payment.midtransEnabled', value: 'false', type: 'BOOLEAN', group: 'payment', label: 'Aktifkan Midtrans', description: 'Aktifkan pembayaran Midtrans' },
    { key: 'payment.midtransClientKey', value: '', type: 'STRING', group: 'payment', label: 'Midtrans Client Key', description: 'Client Key dari Midtrans Dashboard' },
    { key: 'payment.midtransServerKey', value: '', type: 'STRING', group: 'payment', label: 'Midtrans Server Key', description: 'Server Key dari Midtrans Dashboard' },
    { key: 'payment.midtransIsProduction', value: 'false', type: 'BOOLEAN', group: 'payment', label: 'Mode Produksi Midtrans', description: 'Gunakan mode produksi (true) atau sandbox (false)' },

    // Payment - Stripe
    { key: 'payment.stripeEnabled', value: 'false', type: 'BOOLEAN', group: 'payment', label: 'Aktifkan Stripe', description: 'Aktifkan pembayaran Stripe' },
    { key: 'payment.stripeSecretKey', value: '', type: 'STRING', group: 'payment', label: 'Stripe Secret Key', description: 'Secret Key dari Stripe Dashboard' },
    { key: 'payment.stripePublishableKey', value: '', type: 'STRING', group: 'payment', label: 'Stripe Publishable Key', description: 'Publishable Key dari Stripe Dashboard' },
    { key: 'payment.stripeWebhookSecret', value: '', type: 'STRING', group: 'payment', label: 'Stripe Webhook Secret', description: 'Webhook Secret dari Stripe' },

    // Shipping
    { key: 'shipping.freeShippingThreshold', value: '500000', type: 'NUMBER', group: 'shipping', label: 'Minimum Gratis Ongkir', description: 'Minimum pembelian untuk gratis ongkir (dalam IDR)' },
    { key: 'shipping.defaultCourier', value: 'jne', type: 'STRING', group: 'shipping', label: 'Kurir Default', description: 'Kurir pengiriman default' },

    // Email
    { key: 'email.smtpHost', value: '', type: 'STRING', group: 'email', label: 'SMTP Host', description: 'Host SMTP server' },
    { key: 'email.smtpPort', value: '587', type: 'NUMBER', group: 'email', label: 'SMTP Port', description: 'Port SMTP server' },
    { key: 'email.smtpUser', value: '', type: 'STRING', group: 'email', label: 'SMTP Username', description: 'Username SMTP' },
    { key: 'email.smtpPassword', value: '', type: 'STRING', group: 'email', label: 'SMTP Password', description: 'Password SMTP' },
    { key: 'email.fromEmail', value: 'noreply@tokokita.com', type: 'STRING', group: 'email', label: 'Email Pengirim', description: 'Email pengirim notifikasi' },
    { key: 'email.fromName', value: 'TokoKita', type: 'STRING', group: 'email', label: 'Nama Pengirim', description: 'Nama pengirim notifikasi' },
  ]

  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: setting,
      create: setting,
    })
  }

  // 2. Create admin user
  console.log('👤 Creating admin user...')
  const adminPassword = await bcrypt.hash('admin123', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@tokokita.com' },
    update: {},
    create: {
      email: 'admin@tokokita.com',
      name: 'Administrator',
      password: adminPassword,
      role: 'ADMIN',
      emailVerified: new Date(),
    },
  })

  // 3. Create demo user
  console.log('👤 Creating demo user...')
  const demoPassword = await bcrypt.hash('demo123', 12)
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@tokokita.com' },
    update: {},
    create: {
      email: 'demo@tokokita.com',
      name: 'Demo User',
      password: demoPassword,
      role: 'USER',
      emailVerified: new Date(),
    },
  })

  // 4. Create categories
  console.log('📦 Creating categories...')
  const electronics = await prisma.category.upsert({
    where: { slug: 'elektronik' },
    update: {},
    create: {
      name: 'Elektronik',
      slug: 'elektronik',
      description: 'Produk elektronik terbaru dan berkualitas',
      image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400',
    },
  })

  const fashion = await prisma.category.upsert({
    where: { slug: 'fashion' },
    update: {},
    create: {
      name: 'Fashion',
      slug: 'fashion',
      description: 'Pakaian dan aksesoris terkini',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400',
    },
  })

  const home = await prisma.category.upsert({
    where: { slug: 'rumah-tangga' },
    update: {},
    create: {
      name: 'Rumah Tangga',
      slug: 'rumah-tangga',
      description: 'Peralatan rumah tangga lengkap',
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400',
    },
  })

  const sports = await prisma.category.upsert({
    where: { slug: 'olahraga' },
    update: {},
    create: {
      name: 'Olahraga',
      slug: 'olahraga',
      description: 'Peralatan olahraga dan fitness',
      image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400',
    },
  })

  // Sub categories
  const smartphones = await prisma.category.upsert({
    where: { slug: 'smartphone' },
    update: {},
    create: {
      name: 'Smartphone',
      slug: 'smartphone',
      description: 'Smartphone terbaru dari berbagai merk',
      parentId: electronics.id,
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400',
    },
  })

  const laptops = await prisma.category.upsert({
    where: { slug: 'laptop' },
    update: {},
    create: {
      name: 'Laptop & Aksesoris',
      slug: 'laptop',
      description: 'Laptop gaming, ultrabook, dan aksesoris',
      parentId: electronics.id,
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400',
    },
  })

  const mensFashion = await prisma.category.upsert({
    where: { slug: 'fashion-pria' },
    update: {},
    create: {
      name: 'Fashion Pria',
      slug: 'fashion-pria',
      description: 'Pakaian dan aksesoris pria',
      parentId: fashion.id,
      image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=400',
    },
  })

  const womensFashion = await prisma.category.upsert({
    where: { slug: 'fashion-wanita' },
    update: {},
    create: {
      name: 'Fashion Wanita',
      slug: 'fashion-wanita',
      description: 'Pakaian dan aksesoris wanita',
      parentId: fashion.id,
      image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400',
    },
  })

  // 5. Create products
  console.log('🛍️ Creating products...')

  // iPhone 15 Pro
  const iphone15Pro = await prisma.product.upsert({
    where: { slug: 'iphone-15-pro-256gb-natural-titanium' },
    update: {},
    create: {
      name: 'iPhone 15 Pro 256GB Natural Titanium',
      slug: 'iphone-15-pro-256gb-natural-titanium',
      description: 'iPhone 15 Pro hadir dengan desain titanium yang kuat dan ringan, chip A17 Pro yang revolusioner, sistem kamera Pro yang canggih, dan tombol Action yang bisa disesuaikan. Semua dalam desain yang nyaman di genggaman.',
      shortDesc: 'Smartphone flagship Apple dengan chip A17 Pro dan kamera 48MP',
      price: 23499000,
      compareAtPrice: 24999000,
      costPrice: 18000000,
      sku: 'IP15P-256-NT',
      barcode: '194253405927',
      trackQty: true,
      quantity: 50,
      lowStockThreshold: 5,
      weight: 187,
      dimensions: JSON.stringify({ length: 146.6, width: 70.6, height: 8.25 }),
      images: [
        'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800',
        'https://images.unsplash.com/photo-1695048133096-5f7c6d1c7a6b?w=800',
      ],
      isActive: true,
      isFeatured: true,
      metaTitle: 'iPhone 15 Pro 256GB Natural Titanium - TokoKita',
      metaDescription: 'Beli iPhone 15 Pro 256GB Natural Titanium original garansi resmi. Harga terbaik, cicilan 0%, pengiriman cepat.',
      categoryId: smartphones.id,
    },
  })

  // Create variants for iPhone 15 Pro
  await prisma.productVariant.createMany({
    data: [
      {
        name: '128GB Natural Titanium',
        sku: 'IP15P-128-NT',
        price: 21499000,
        compareAtPrice: 22999000,
        quantity: 30,
        weight: 187,
        images: ['https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800'],
        attributes: JSON.stringify({ storage: '128GB', color: 'Natural Titanium' }),
        productId: iphone15Pro.id,
      },
      {
        name: '256GB Natural Titanium',
        sku: 'IP15P-256-NT',
        price: 23499000,
        compareAtPrice: 24999000,
        quantity: 50,
        weight: 187,
        images: ['https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800'],
        attributes: JSON.stringify({ storage: '256GB', color: 'Natural Titanium' }),
        productId: iphone15Pro.id,
      },
      {
        name: '512GB Natural Titanium',
        sku: 'IP15P-512-NT',
        price: 27499000,
        compareAtPrice: 28999000,
        quantity: 20,
        weight: 187,
        images: ['https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800'],
        attributes: JSON.stringify({ storage: '512GB', color: 'Natural Titanium' }),
        productId: iphone15Pro.id,
      },
      {
        name: '1TB Natural Titanium',
        sku: 'IP15P-1TB-NT',
        price: 31499000,
        compareAtPrice: 32999000,
        quantity: 10,
        weight: 187,
        images: ['https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800'],
        attributes: JSON.stringify({ storage: '1TB', color: 'Natural Titanium' }),
        productId: iphone15Pro.id,
      },
    ],
    skipDuplicates: true,
  })

  // MacBook Air M3
  const macbookAirM3 = await prisma.product.upsert({
    where: { slug: 'macbook-air-m3-13inch-256gb' },
    update: {},
    create: {
      name: 'MacBook Air M3 13-inch 256GB',
      slug: 'macbook-air-m3-13inch-256gb',
      description: 'MacBook Air dengan chip M3 menghadirkan performa luar biasa dalam desain tipis dan ringan. Layar Liquid Retina 13,6 inci, hingga 18 jam pemakaian baterai, dan sistem pendinginan tanpa kipas.',
      shortDesc: 'Laptop ultraportable dengan chip M3, layar 13.6" Liquid Retina',
      price: 18499000,
      compareAtPrice: 19999000,
      costPrice: 14000000,
      sku: 'MBA-M3-13-256',
      barcode: '194253406789',
      trackQty: true,
      quantity: 25,
      lowStockThreshold: 3,
      weight: 1240,
      dimensions: JSON.stringify({ length: 304.1, width: 215, height: 11.3 }),
      images: [
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800',
        'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800',
      ],
      isActive: true,
      isFeatured: true,
      metaTitle: 'MacBook Air M3 13-inch 256GB - TokoKita',
      metaDescription: 'Beli MacBook Air M3 13-inch 256GB original garansi resmi. Harga terbaik, cicilan 0%, pengiriman cepat.',
      categoryId: laptops.id,
    },
  })

  await prisma.productVariant.createMany({
    data: [
      {
        name: '256GB Midnight',
        sku: 'MBA-M3-13-256-MN',
        price: 18499000,
        compareAtPrice: 19999000,
        quantity: 15,
        weight: 1240,
        images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800'],
        attributes: JSON.stringify({ storage: '256GB', color: 'Midnight' }),
        productId: macbookAirM3.id,
      },
      {
        name: '512GB Midnight',
        sku: 'MBA-M3-13-512-MN',
        price: 21499000,
        compareAtPrice: 22999000,
        quantity: 10,
        weight: 1240,
        images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800'],
        attributes: JSON.stringify({ storage: '512GB', color: 'Midnight' }),
        productId: macbookAirM3.id,
      },
      {
        name: '256GB Starlight',
        sku: 'MBA-M3-13-256-SL',
        price: 18499000,
        compareAtPrice: 19999000,
        quantity: 15,
        weight: 1240,
        images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800'],
        attributes: JSON.stringify({ storage: '256GB', color: 'Starlight' }),
        productId: macbookAirM3.id,
      },
      {
        name: '512GB Starlight',
        sku: 'MBA-M3-13-512-SL',
        price: 21499000,
        compareAtPrice: 22999000,
        quantity: 10,
        weight: 1240,
        images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800'],
        attributes: JSON.stringify({ storage: '512GB', color: 'Starlight' }),
        productId: macbookAirM3.id,
      },
    ],
    skipDuplicates: true,
  })

  // Samsung Galaxy S24 Ultra
  const galaxyS24Ultra = await prisma.product.upsert({
    where: { slug: 'samsung-galaxy-s24-ultra-256gb' },
    update: {},
    create: {
      name: 'Samsung Galaxy S24 Ultra 256GB',
      slug: 'samsung-galaxy-s24-ultra-256gb',
      description: 'Galaxy S24 Ultra hadir dengan Galaxy AI yang mengubah cara Anda berkomunikasi, berkreasi, dan menjelajahi dunia. Kamera 200MP dengan Zoom Optik 10x, S Pen terintegrasi, dan layar Dynamic AMOLED 2X 6,8 inci.',
      shortDesc: 'Flagship Samsung dengan Galaxy AI, kamera 200MP, dan S Pen',
      price: 19999000,
      compareAtPrice: 21999000,
      costPrice: 15000000,
      sku: 'SGS24U-256',
      barcode: '8806095345678',
      trackQty: true,
      quantity: 40,
      lowStockThreshold: 5,
      weight: 232,
      dimensions: JSON.stringify({ length: 162.3, width: 79, height: 8.6 }),
      images: [
        'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800',
        'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800',
      ],
      isActive: true,
      isFeatured: true,
      metaTitle: 'Samsung Galaxy S24 Ultra 256GB - TokoKita',
      metaDescription: 'Beli Samsung Galaxy S24 Ultra 256GB original garansi resmi. Harga terbaik, cicilan 0%, pengiriman cepat.',
      categoryId: smartphones.id,
    },
  })

  await prisma.productVariant.createMany({
    data: [
      {
        name: '256GB Titanium Black',
        sku: 'SGS24U-256-TB',
        price: 19999000,
        compareAtPrice: 21999000,
        quantity: 25,
        weight: 232,
        images: ['https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800'],
        attributes: JSON.stringify({ storage: '256GB', color: 'Titanium Black' }),
        productId: galaxyS24Ultra.id,
      },
      {
        name: '512GB Titanium Black',
        sku: 'SGS24U-512-TB',
        price: 21999000,
        compareAtPrice: 23999000,
        quantity: 15,
        weight: 232,
        images: ['https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800'],
        attributes: JSON.stringify({ storage: '512GB', color: 'Titanium Black' }),
        productId: galaxyS24Ultra.id,
      },
      {
        name: '256GB Titanium Gray',
        sku: 'SGS24U-256-TG',
        price: 19999000,
        compareAtPrice: 21999000,
        quantity: 25,
        weight: 232,
        images: ['https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800'],
        attributes: JSON.stringify({ storage: '256GB', color: 'Titanium Gray' }),
        productId: galaxyS24Ultra.id,
      },
      {
        name: '512GB Titanium Gray',
        sku: 'SGS24U-512-TG',
        price: 21999000,
        compareAtPrice: 23999000,
        quantity: 15,
        weight: 232,
        images: ['https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800'],
        attributes: JSON.stringify({ storage: '512GB', color: 'Titanium Gray' }),
        productId: galaxyS24Ultra.id,
      },
    ],
    skipDuplicates: true,
  })

  // Fashion products
  const nikeAirMax = await prisma.product.upsert({
    where: { slug: 'nike-air-max-270-mens' },
    update: {},
    create: {
      name: 'Nike Air Max 270 Men\'s Running Shoes',
      slug: 'nike-air-max-270-mens',
      description: 'Nike Air Max 270 menampilkan unit Air Max yang besar di tumit untuk pengisian yang lembut di setiap langkah. Desain dengan mesh yang ringan dan breathable menjaga kaki tetap sejuk.',
      shortDesc: 'Sepatu lari pria dengan unit Air Max tumit besar',
      price: 1899000,
      compareAtPrice: 2299000,
      costPrice: 900000,
      sku: 'NK-AM270-M',
      barcode: '194837265412',
      trackQty: true,
      quantity: 100,
      lowStockThreshold: 10,
      weight: 310,
      dimensions: JSON.stringify({ length: 30, width: 12, height: 10 }),
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
        'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800',
      ],
      isActive: true,
      isFeatured: true,
      metaTitle: 'Nike Air Max 270 Men\'s Running Shoes - TokoKita',
      metaDescription: 'Beli Nike Air Max 270 Men\'s Running Shoes original. Harga terbaik, berbagai ukuran tersedia.',
      categoryId: mensFashion.id,
    },
  })

  await prisma.productVariant.createMany({
    data: [
      { name: 'UK 40 / US 7', sku: 'NK-AM270-M-40', price: 1899000, compareAtPrice: 2299000, quantity: 20, weight: 310, images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800'], attributes: JSON.stringify({ size: 'UK 40 / US 7', color: 'Black/White' }), productId: nikeAirMax.id },
      { name: 'UK 41 / US 8', sku: 'NK-AM270-M-41', price: 1899000, compareAtPrice: 2299000, quantity: 30, weight: 310, images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800'], attributes: JSON.stringify({ size: 'UK 41 / US 8', color: 'Black/White' }), productId: nikeAirMax.id },
      { name: 'UK 42 / US 9', sku: 'NK-AM270-M-42', price: 1899000, compareAtPrice: 2299000, quantity: 30, weight: 310, images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800'], attributes: JSON.stringify({ size: 'UK 42 / US 9', color: 'Black/White' }), productId: nikeAirMax.id },
      { name: 'UK 43 / US 10', sku: 'NK-AM270-M-43', price: 1899000, compareAtPrice: 2299000, quantity: 20, weight: 310, images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800'], attributes: JSON.stringify({ size: 'UK 43 / US 10', color: 'Black/White' }), productId: nikeAirMax.id },
    ],
    skipDuplicates: true,
  })

  const zaraDress = await prisma.product.upsert({
    where: { slug: 'zara-floral-midi-dress' },
    update: {},
    create: {
      name: 'Zara Floral Print Midi Dress',
      slug: 'zara-floral-midi-dress',
      description: 'Gaun midi dengan motif bunga yang elegan dan feminin. Terbuat dari bahan viscose yang lembut dan nyaman dipakai seharian. Cocok untuk acara santai maupun semi-formal.',
      shortDesc: 'Gaun midi floral print viscose, nyaman dan elegan',
      price: 499000,
      compareAtPrice: 699000,
      costPrice: 200000,
      sku: 'ZR-FMD-001',
      barcode: '8435678901234',
      trackQty: true,
      quantity: 80,
      lowStockThreshold: 8,
      weight: 180,
      dimensions: JSON.stringify({ length: 120, width: 40, height: 1 }),
      images: [
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800',
        'https://images.unsplash.com/photo-1612336307429-8a898d10e223?w=800',
      ],
      isActive: true,
      isFeatured: false,
      metaTitle: 'Zara Floral Print Midi Dress - TokoKita',
      metaDescription: 'Beli Zara Floral Print Midi Dress original. Berbagai ukuran tersedia, pengiriman cepat.',
      categoryId: womensFashion.id,
    },
  })

  await prisma.productVariant.createMany({
    data: [
      { name: 'XS', sku: 'ZR-FMD-001-XS', price: 499000, compareAtPrice: 699000, quantity: 15, weight: 180, images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800'], attributes: JSON.stringify({ size: 'XS', color: 'Floral Multi' }), productId: zaraDress.id },
      { name: 'S', sku: 'ZR-FMD-001-S', price: 499000, compareAtPrice: 699000, quantity: 25, weight: 180, images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800'], attributes: JSON.stringify({ size: 'S', color: 'Floral Multi' }), productId: zaraDress.id },
      { name: 'M', sku: 'ZR-FMD-001-M', price: 499000, compareAtPrice: 699000, quantity: 25, weight: 180, images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800'], attributes: JSON.stringify({ size: 'M', color: 'Floral Multi' }), productId: zaraDress.id },
      { name: 'L', sku: 'ZR-FMD-001-L', price: 499000, compareAtPrice: 699000, quantity: 15, weight: 180, images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800'], attributes: JSON.stringify({ size: 'L', color: 'Floral Multi' }), productId: zaraDress.id },
    ],
    skipDuplicates: true,
  })

  // Home products
  const dysonVacuum = await prisma.product.upsert({
    where: { slug: 'dyson-v15-detect-absolute' },
    update: {},
    create: {
      name: 'Dyson V15 Detect Absolute Vacuum',
      slug: 'dyson-v15-detect-absolute',
      description: 'Vacuum nirkabel paling cerdas Dyson dengan laser yang mengungkap debu tersembunyi, sensor piezo yang menghitung dan mengukur partikel debu, dan motor Hyperdymium yang powerful.',
      shortDesc: 'Vacuum nirkabel cerdas dengan laser deteksi debu',
      price: 8999000,
      compareAtPrice: 9999000,
      costPrice: 6500000,
      sku: 'DY-V15-DA',
      barcode: '5025155078901',
      trackQty: true,
      quantity: 15,
      lowStockThreshold: 2,
      weight: 3000,
      dimensions: JSON.stringify({ length: 250, width: 120, height: 280 }),
      images: [
        'https://images.unsplash.com/photo-1558387089-4d5a3f9c6c4a?w=800',
        'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800',
      ],
      isActive: true,
      isFeatured: true,
      metaTitle: 'Dyson V15 Detect Absolute Vacuum - TokoKita',
      metaDescription: 'Beli Dyson V15 Detect Absolute original garansi resmi. Harga terbaik, cicilan 0%, pengiriman cepat.',
      categoryId: home.id,
    },
  })

  await prisma.productVariant.createMany({
    data: [
      { name: 'Standard', sku: 'DY-V15-DA-STD', price: 8999000, compareAtPrice: 9999000, quantity: 10, weight: 3000, images: ['https://images.unsplash.com/photo-1558387089-4d5a3f9c6c4a?w=800'], attributes: JSON.stringify({ edition: 'Standard', color: 'Nickel/Blue' }), productId: dysonVacuum.id },
      { name: 'Complete', sku: 'DY-V15-DA-CMP', price: 9999000, compareAtPrice: 10999000, quantity: 5, weight: 3500, images: ['https://images.unsplash.com/photo-1558387089-4d5a3f9c6c4a?w=800'], attributes: JSON.stringify({ edition: 'Complete', color: 'Nickel/Blue' }), productId: dysonVacuum.id },
    ],
    skipDuplicates: true,
  })

  // Sports products
  const yogaMat = await prisma.product.upsert({
    where: { slug: 'manduka-pro-yoga-mat' },
    update: {},
    create: {
      name: 'Manduka PRO Yoga Mat 6mm',
      slug: 'manduka-pro-yoga-mat',
      description: 'Manduka PRO Yoga Mat adalah mat yoga premium yang dirancang untuk seumur hidup. Lebeb tebal 6mm memberikan cushioning superior, permukaan closed-cell mencegah bakteri, dan garansi seumur hidup.',
      shortDesc: 'Mat yoga premium 6mm dengan garansi seumur hidup',
      price: 1899000,
      compareAtPrice: 2199000,
      costPrice: 1200000,
      sku: 'MK-PRO-YM-6MM',
      barcode: '814743020123',
      trackQty: true,
      quantity: 50,
      lowStockThreshold: 5,
      weight: 2600,
      dimensions: JSON.stringify({ length: 180, width: 60, height: 0.6 }),
      images: [
        'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800',
        'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800',
      ],
      isActive: true,
      isFeatured: false,
      metaTitle: 'Manduka PRO Yoga Mat 6mm - TokoKita',
      metaDescription: 'Beli Manduka PRO Yoga Mat 6mm original. Garansi seumur hidup, berbagai warna tersedia.',
      categoryId: sports.id,
    },
  })

  await prisma.productVariant.createMany({
    data: [
      { name: 'Black', sku: 'MK-PRO-YM-6MM-BK', price: 1899000, compareAtPrice: 2199000, quantity: 15, weight: 2600, images: ['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800'], attributes: JSON.stringify({ color: 'Black', thickness: '6mm' }), productId: yogaMat.id },
      { name: 'Purple', sku: 'MK-PRO-YM-6MM-PU', price: 1899000, compareAtPrice: 2199000, quantity: 15, weight: 2600, images: ['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800'], attributes: JSON.stringify({ color: 'Purple', thickness: '6mm' }), productId: yogaMat.id },
      { name: 'Blue', sku: 'MK-PRO-YM-6MM-BL', price: 1899000, compareAtPrice: 2199000, quantity: 10, weight: 2600, images: ['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800'], attributes: JSON.stringify({ color: 'Blue', thickness: '6mm' }), productId: yogaMat.id },
      { name: 'Green', sku: 'MK-PRO-YM-6MM-GR', price: 1899000, compareAtPrice: 2199000, quantity: 10, weight: 2600, images: ['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800'], attributes: JSON.stringify({ color: 'Green', thickness: '6mm' }), productId: yogaMat.id },
    ],
    skipDuplicates: true,
  })

  // 6. Create coupons
  console.log('🎫 Creating coupons...')
  await prisma.coupon.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: {
      code: 'WELCOME10',
      name: 'Selamat Datang 10%',
      description: 'Diskon 10% untuk pelanggan baru, maksimal Rp 50.000',
      type: 'PERCENTAGE',
      value: 10,
      minAmount: 100000,
      maxDiscount: 50000,
      usageLimit: 1000,
      usedCount: 0,
      isActive: true,
      appliesTo: 'ALL',
    },
  })

  await prisma.coupon.upsert({
    where: { code: 'FREESHIP' },
    update: {},
    create: {
      code: 'FREESHIP',
      name: 'Gratis Ongkir',
      description: 'Gratis biaya pengiriman untuk pembelian minimal Rp 500.000',
      type: 'FREE_SHIPPING',
      value: 0,
      minAmount: 500000,
      usageLimit: 500,
      usedCount: 0,
      isActive: true,
      appliesTo: 'ALL',
    },
  })

  await prisma.coupon.upsert({
    where: { code: 'SAVE100K' },
    update: {},
    create: {
      code: 'SAVE100K',
      name: 'Hemat 100K',
      description: 'Potongan langsung Rp 100.000 untuk pembelian minimal Rp 1.000.000',
      type: 'FIXED_AMOUNT',
      value: 100000,
      minAmount: 1000000,
      usageLimit: 200,
      usedCount: 0,
      isActive: true,
      appliesTo: 'ALL',
    },
  })

  // 7. Create demo address for demo user
  console.log('📍 Creating demo address...')
  await prisma.address.upsert({
    where: { id: 'demo-address-1' },
    update: {},
    create: {
      id: 'demo-address-1',
      userId: demoUser.id,
      name: 'Demo User',
      phone: '081234567890',
      addressLine1: 'Jl. Sudirman No. 123',
      addressLine2: 'Kav. 45-46',
      city: 'Jakarta Selatan',
      state: 'DKI Jakarta',
      postalCode: '12190',
      country: 'Indonesia',
      isDefault: true,
      type: 'SHIPPING',
    },
  })

  console.log('✅ Database seed completed successfully!')
  console.log('')
  console.log('📋 Summary:')
  console.log(`   - Admin user: admin@tokokita.com / admin123`)
  console.log(`   - Demo user: demo@tokokita.com / demo123`)
  console.log(`   - Categories: ${await prisma.category.count()} created`)
  console.log(`   - Products: ${await prisma.product.count()} created`)
  console.log(`   - Coupons: ${await prisma.coupon.count()} created`)
  console.log(`   - Settings: ${await prisma.setting.count()} created`)
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })