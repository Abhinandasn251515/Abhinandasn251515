export type PaymentStatus = 'pending' | 'completed' | 'failed';
export type PaymentMethod = 'stripe_checkout' | 'stripe_elements';

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  thumbnailUrl: string;
  fileUrl: string;
  quantity: number;
}

export interface Order {
  id: string;
  orderId: string;
  userId: string;
  userEmail: string;
  items: OrderItem[];
  subtotal: number;
  total: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  stripePaymentIntentId?: string;
  stripeSessionId?: string;
  createdAt: Date;
  completedAt?: Date;
}

export interface CreateOrderInput {
  userId: string;
  userEmail: string;
  items: OrderItem[];
  subtotal: number;
  total: number;
  paymentMethod: PaymentMethod;
}
