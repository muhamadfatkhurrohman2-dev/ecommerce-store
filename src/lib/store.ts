import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export interface CartItem {
  id: string
  productId: string
  variantId?: string
  name: string
  slug: string
  price: number
  compareAtPrice?: number
  image: string
  quantity: number
  variantName?: string
  variantAttributes?: Record<string, string>
  stock: number
}

export interface CartState {
  items: CartItem[]
  isOpen: boolean
  addItem: (item: Omit<CartItem, 'id'>) => void
  removeItem: (productId: string, variantId?: string) => void
  updateQuantity: (productId: string, quantity: number, variantId?: string) => void
  clearCart: () => void
  toggleCart: () => void
  openCart: () => void
  closeCart: () => void
  getTotalItems: () => number
  getSubtotal: () => number
  getTotal: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (item) =>
        set((state) => {
          const existingIndex = state.items.findIndex(
            (i) => i.productId === item.productId && i.variantId === item.variantId
          )

          if (existingIndex >= 0) {
            const newItems = [...state.items]
            const newQuantity = Math.min(
              newItems[existingIndex].quantity + item.quantity,
              newItems[existingIndex].stock
            )
            newItems[existingIndex].quantity = newQuantity
            return { items: newItems }
          }

          return { items: [...state.items, { ...item, id: `${item.productId}-${item.variantId || 'default'}` }] }
        }),

      removeItem: (productId, variantId) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variantId === variantId)
          ),
        })),

      updateQuantity: (productId, quantity, variantId) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId && item.variantId === variantId
              ? { ...item, quantity: Math.max(1, Math.min(quantity, item.stock)) }
              : item
          ),
        })),

      clearCart: () => set({ items: [] }),

      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      getTotalItems: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
      getSubtotal: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      getTotal: () => get().getSubtotal(),
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
)

export interface WishlistItem {
  id: string
  productId: string
  variantId?: string
  name: string
  slug: string
  price: number
  image: string
  variantName?: string
}

interface WishlistState {
  items: WishlistItem[]
  addItem: (item: Omit<WishlistItem, 'id'>) => void
  removeItem: (productId: string, variantId?: string) => void
  clearWishlist: () => void
  isInWishlist: (productId: string, variantId?: string) => boolean
  toggleItem: (item: Omit<WishlistItem, 'id'>) => void
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) =>
        set((state) => {
          const exists = state.items.some(
            (i) => i.productId === item.productId && i.variantId === item.variantId
          )
          if (exists) return state
          return {
            items: [...state.items, { ...item, id: `${item.productId}-${item.variantId || 'default'}` }],
          }
        }),

      removeItem: (productId, variantId) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variantId === variantId)
          ),
        })),

      clearWishlist: () => set({ items: [] }),

      isInWishlist: (productId, variantId) =>
        get().items.some(
          (i) => i.productId === productId && i.variantId === variantId
        ),

      toggleItem: (item) => {
        if (get().isInWishlist(item.productId, item.variantId)) {
          get().removeItem(item.productId, item.variantId)
        } else {
          get().addItem(item)
        }
      },
    }),
    {
      name: 'wishlist-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
)