import Link from 'next/link'
import { ShoppingBag, Truck, Shield, RotateCcw, Facebook, Instagram, Twitter, Youtube, Mail, MapPin, Phone } from 'lucide-react'

const footerLinks = {
  bantuan: [
    { name: 'Cara Belanja', href: '/help/cara-belanja' },
    { name: 'Metode Pembayaran', href: '/help/pembayaran' },
    { name: 'Pengiriman', href: '/help/pengiriman' },
    { name: 'Retur & Pengembalian', href: '/help/retur' },
    { name: 'FAQ', href: '/help/faq' },
    { name: 'Hubungi Kami', href: '/contact' },
  ],
  perusahaan: [
    { name: 'Tentang Kami', href: '/about' },
    { name: 'Karir', href: '/careers' },
    { name: 'Blog', href: '/blog' },
    { name: 'Mitra', href: '/mitra' },
    { name: 'Pers', href: '/press' },
    { name: 'Keberlanjutan', href: '/sustainability' },
  ],
  hukum: [
    { name: 'Syarat & Ketentuan', href: '/terms' },
    { name: 'Kebijakan Privasi', href: '/privacy' },
    { name: 'Kebijakan Cookie', href: '/cookies' },
    { name: 'Hak Kekayaan Intelektual', href: '/ip-policy' },
  ],
}

const features = [
  { icon: Truck, title: 'Pengiriman Cepat', desc: 'Dikirim hari yang sama untuk order sebelum 12.00' },
  { icon: RotateCcw, title: 'Retur Mudah', desc: 'Retur gratis 30 hari tanpa ribet' },
  { icon: Shield, title: 'Garansi Resmi', desc: 'Produk 100% original bergaransi resmi' },
  { icon: Mail, title: 'Dukungan 24/7', desc: 'Live chat & email support siap membantu' },
]

const socialLinks = [
  { icon: Facebook, href: 'https://facebook.com', label: 'Facebook' },
  { icon: Instagram, href: 'https://instagram.com', label: 'Instagram' },
  { icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
  { icon: Youtube, href: 'https://youtube.com', label: 'YouTube' },
]

const paymentMethods = [
  { name: 'Visa', icon: '💳' },
  { name: 'Mastercard', icon: '💳' },
  { name: 'BCA', icon: '🏦' },
  { name: 'Mandiri', icon: '🏦' },
  { name: 'BRI', icon: '🏦' },
  { name: 'GoPay', icon: '📱' },
  { name: 'OVO', icon: '📱' },
  { name: 'DANA', icon: '📱' },
  { name: 'ShopeePay', icon: '📱' },
  { name: 'Alfamart', icon: '🏪' },
  { name: 'Indomaret', icon: '🏪' },
]

export function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      {/* Features Bar */}
      <div className="border-b border-gray-200 bg-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 md:grid-cols-4">
          {features.map((feature) => (
            <div key={feature.title} className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <feature.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">{feature.title}</h3>
                <p className="text-sm text-gray-500">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Footer */}
      <div className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
            {/* Brand */}
            <div className="col-span-2 lg:col-span-1">
              <Link href="/" className="flex items-center gap-2 font-bold text-xl text-gray-900" aria-label="TokoKita - Beranda">
                <ShoppingBag className="h-8 w-8 text-primary" />
                <span>TokoKita</span>
              </Link>
              <p className="mt-4 text-sm text-gray-500">
                Toko online terpercaya dengan jutaan produk berkualitas. Belanja mudah, aman, dan cepat.
              </p>
              <div className="mt-6 flex gap-4">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-gray-900 transition-colors"
                    aria-label={social.label}
                  >
                    <social.icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            </div>

            {/* Bantuan */}
            <nav aria-label="Bantuan">
              <h3 className="text-sm font-semibold text-gray-900">Bantuan</h3>
              <ul className="mt-4 space-y-3">
                {footerLinks.bantuan.map((link) => (
                  <li key={link.name}>
                    <Link href={link.href} className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Perusahaan */}
            <nav aria-label="Perusahaan">
              <h3 className="text-sm font-semibold text-gray-900">Perusahaan</h3>
              <ul className="mt-4 space-y-3">
                {footerLinks.perusahaan.map((link) => (
                  <li key={link.name}>
                    <Link href={link.href} className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Hukum */}
            <nav aria-label="Hukum">
              <h3 className="text-sm font-semibold text-gray-900">Hukum</h3>
              <ul className="mt-4 space-y-3">
                {footerLinks.hukum.map((link) => (
                  <li key={link.name}>
                    <Link href={link.href} className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Contact */}
            <address className="not-italic" aria-label="Kontak">
              <h3 className="text-sm font-semibold text-gray-900">Kontak Kami</h3>
              <ul className="mt-4 space-y-3 text-sm text-gray-500">
                <li className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0 text-gray-400" aria-hidden="true" />
                  <span>Jl. Sudirman No. 123, Jakarta Pusat 10220</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 flex-shrink-0 text-gray-400" aria-hidden="true" />
                  <a href="tel:+62211234567" className="hover:text-gray-900 transition-colors">021-1234-567</a>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 flex-shrink-0 text-gray-400" aria-hidden="true" />
                  <a href="mailto:hello@tokokita.com" className="hover:text-gray-900 transition-colors">hello@tokokita.com</a>
                </li>
              </ul>
            </address>
          </div>

          {/* Divider */}
          <div className="mt-12 border-t border-gray-200" />

          {/* Bottom Bar */}
          <div className="mt-8 flex flex-col items-center justify-between gap-4 md:flex-row">
            <p className="text-sm text-gray-500">
              &copy; {new Date().getFullYear()} TokoKita. Semua hak cipta dilindungi.
            </p>

            {/* Payment Methods */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="text-sm text-gray-500">Metode pembayaran:</span>
              <div className="flex items-center gap-2">
                {paymentMethods.map((method) => (
                  <span
                    key={method.name}
                    className="flex items-center gap-1 rounded bg-white px-2 py-1 text-xs font-medium text-gray-600 shadow-sm border border-gray-200"
                    title={method.name}
                  >
                    <span aria-hidden="true">{method.icon}</span>
                    {method.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}