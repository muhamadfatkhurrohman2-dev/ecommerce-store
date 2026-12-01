import Stripe from 'stripe'

export interface StripeConfig {
  publishableKey: string
  secretKey: string
  webhookSecret: string
}

export interface StripeCheckoutSessionRequest {
  orderId: string
  amount: number
  currency: string
  customerEmail: string
  customerName?: string
  metadata?: Record<string, string>
  successUrl: string
  cancelUrl: string
}

let stripeInstance: Stripe | null = null

export function getStripeClient(config: StripeConfig): Stripe {
  if (!stripeInstance) {
    stripeInstance = new Stripe(config.secretKey, {
      apiVersion: '2024-12-18.acacia',
      typescript: true,
    })
  }
  return stripeInstance
}

export async function createCheckoutSession(
  config: StripeConfig,
  request: StripeCheckoutSessionRequest
): Promise<{ sessionId: string; url: string }> {
  const stripe = getStripeClient(config)

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    customer_email: request.customerEmail,
    line_items: [
      {
        price_data: {
          currency: request.currency.toLowerCase(),
          product_data: {
            name: `Pesanan ${request.orderId}`,
            description: `Pembayaran untuk pesanan ${request.orderId}`,
            metadata: request.metadata || {},
          },
          unit_amount: Math.round(request.amount * (request.currency === 'IDR' ? 1 : 100)),
        },
        quantity: 1,
      },
    ],
    success_url: request.successUrl,
    cancel_url: request.cancelUrl,
    metadata: {
      orderId: request.orderId,
      ...request.metadata,
    },
  })

  return { sessionId: session.id, url: session.url! }
}

export async function getPaymentIntentStatus(config: StripeConfig, paymentIntentId: string) {
  const stripe = getStripeClient(config)
  return stripe.paymentIntents.retrieve(paymentIntentId)
}

export function constructWebhookEvent(
  config: StripeConfig,
  payload: string | Buffer,
  signature: string
): Stripe.Event {
  const stripe = getStripeClient(config)
  return stripe.webhooks.constructEvent(payload, signature, config.webhookSecret)
}

export function isPaymentSuccessful(event: Stripe.Event): boolean {
  return event.type === 'checkout.session.completed' ||
    event.type === 'payment_intent.succeeded'
}

export function isPaymentFailed(event: Stripe.Event): boolean {
  return event.type === 'payment_intent.payment_failed' ||
    event.type === 'checkout.session.expired'
}

export function formatOrderId(prefix: string = 'ORD'): string {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `${prefix}-${timestamp}-${random}`
}