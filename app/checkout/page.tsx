'use client';

import { useRouter } from 'next/navigation';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { formatPrice } from '@/lib/utils';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Link from 'next/link';
import StripeCheckoutButton from '@/components/checkout/StripeCheckoutButton';

export default function CheckoutPage() {
  const router = useRouter();
  const { currentUser } = useAuth();
  const { cartItems, subtotal } = useCart();

  if (!currentUser) {
    router.push('/login');
    return null;
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Cart is Empty</h2>
            <p className="text-gray-600 mb-6">Add some products to checkout</p>
            <Link href="/">
              <Button>Browse Products</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Order Summary */}
        <div>
          <Card>
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div key={item.productId} className="flex justify-between">
                  <span className="text-gray-700">{item.title}</span>
                  <span className="font-semibold">{formatPrice(item.price)}</span>
                </div>
              ))}
              <div className="border-t pt-4">
                <div className="flex justify-between text-xl font-bold">
                  <span>Total:</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Payment Section */}
        <div>
          <Card>
            <h2 className="text-xl font-bold mb-4">Payment</h2>
            <p className="text-gray-600 mb-6">
              Complete your purchase securely with Stripe.
            </p>

            <StripeCheckoutButton />

            <p className="text-xs text-gray-500 mt-4 text-center">
              By completing this purchase, you agree to our terms of service.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
