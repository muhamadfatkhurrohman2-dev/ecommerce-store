import crypto from 'crypto'

export interface MidtransConfig {
  clientKey: string
  serverKey: string
  isProduction: boolean
}

export interface MidtransSnapRequest {
  transaction_details: {
    order_id: string
    gross_amount: number
  }
  customer_details?: {
    first_name?: string
    last_name?: string
    email?: string
    phone?: string
    billing_address?: MidtransAddress
    shipping_address?: MidtransAddress
  }
  item_details?: MidtransItemDetail[]
  callbacks?: {
    finish?: string
    error?: string
    pending?: string
  }
}

export interface MidtransAddress {
  first_name?: string
  last_name?: string
  email?: string
  phone?: string
  address?: string
  city?: string
  postal_code?: string
  country_code?: string
}

export interface MidtransItemDetail {
  id: string
  price: number
  quantity: number
  name: string
  brand?: string
  category?: string
  merchant_name?: string
}

export interface MidtransSnapResponse {
  token: string
  redirect_url: string
}

export interface MidtransNotification {
  transaction_time: string
  transaction_status: string
  transaction_id: string
  status_message: string
  status_code: string
  signature_key: string
  payment_type: string
  order_id: string
  merchant_id: string
  gross_amount: string
  fraud_status?: string
  currency?: string
  masked_card?: string
  bank?: string
  biller_code?: string
  bill_key?: string
  payment_option_type?: string
  va_numbers?: Array<{ bank: string; va_number: string }>
  acquirer?: string
  eci?: string
}

export class MidtransClient {
  private config: MidtransConfig
  private baseUrl: string

  constructor(config: MidtransConfig) {
    this.config = config
    this.baseUrl = config.isProduction
      ? 'https://app.midtrans.com/snap/v1'
      : 'https://app.sandbox.midtrans.com/snap/v1'
  }

  private getAuthHeader(): string {
    const credentials = Buffer.from(`${this.config.serverKey}:`).toString('base64')
    return `Basic ${credentials}`
  }

  async createTransaction(request: MidtransSnapRequest): Promise<MidtransSnapResponse> {
    const response = await fetch(`${this.baseUrl}/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': this.getAuthHeader(),
      },
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Midtrans API Error: ${error.error_messages?.join(', ') || response.statusText}`)
    }

    return response.json()
  }

  async getTransactionStatus(orderId: string): Promise<MidtransNotification> {
    const response = await fetch(`${this.baseUrl.replace('/snap/v1', '')}/v2/${orderId}/status`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': this.getAuthHeader(),
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to get transaction status: ${response.statusText}`)
    }

    return response.json()
  }

  verifySignature(notification: MidtransNotification): boolean {
    const { order_id, status_code, gross_amount, signature_key } = notification
    const serverKey = this.config.serverKey

    const input = `${order_id}${status_code}${gross_amount}${serverKey}`
    const hash = crypto.createHash('sha512').update(input).digest('hex')

    return hash === signature_key
  }

  getPaymentMethodLabel(paymentType: string): string {
    const methods: Record<string, string> = {
      'bank_transfer': 'Transfer Bank',
      'echannel': 'Mandiri Bill Payment',
      'permata': 'Permata Virtual Account',
      'bca_va': 'BCA Virtual Account',
      'bni_va': 'BNI Virtual Account',
      'bri_va': 'BRI Virtual Account',
      'cimb_va': 'CIMB Virtual Account',
      'danamon_va': 'Danamon Virtual Account',
      'other_va': 'Virtual Account Lainnya',
      'gopay': 'GoPay',
      'shopeepay': 'ShopeePay',
      'dana': 'DANA',
      'ovo': 'OVO',
      'linkaja': 'LinkAja',
      'credit_card': 'Kartu Kredit',
      'cstore': 'Indomaret/Alfamart',
      'akulaku': 'Akulaku',
      'kredivo': 'Kredivo',
    }
    return methods[paymentType] || paymentType
  }

  isTransactionSuccess(status: string, fraudStatus?: string): boolean {
    const successStatuses = ['settlement', 'capture']
    const pendingStatuses = ['pending']

    if (successStatuses.includes(status)) {
      if (fraudStatus && (fraudStatus === 'challenge' || fraudStatus === 'deny')) {
        return false
      }
      return true
    }

    return false
  }

  isTransactionPending(status: string): boolean {
    return ['pending'].includes(status)
  }

  isTransactionFailed(status: string, fraudStatus?: string): boolean {
    const failStatuses = ['deny', 'cancel', 'expire', 'failure']
    if (failStatuses.includes(status)) return true
    if (fraudStatus && (fraudStatus === 'challenge' || fraudStatus === 'deny')) return true
    return false
  }
}

export function createMidtransClient(config: MidtransConfig): MidtransClient {
  return new MidtransClient(config)
}

export function formatOrderId(prefix: string = 'ORD'): string {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `${prefix}-${timestamp}-${random}`
}