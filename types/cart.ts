export interface CartItem {
  productId: string;
  title: string;
  price: number;
  thumbnailUrl: string;
  quantity: number;
}

export interface Cart {
  userId: string;
  items: CartItem[];
  subtotal: number;
  updatedAt: Date;
}

export interface AddToCartInput {
  productId: string;
}

export interface RemoveFromCartInput {
  productId: string;
}
