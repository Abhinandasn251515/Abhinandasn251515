'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import Button from '@/components/ui/Button';

export default function StripeCheckoutButton() {
  const { currentUser } = useAuth();
  const { cartItems } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCheckout = async () => {
    if (!currentUser) {
      setError('Please log in to continue');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/checkout/stripe-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems,
          userId: currentUser.uid,
          userEmail: currentUser.email,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Checkout failed');
      }

      const { url } = await response.json();

      // Redirect to Stripe Checkout
      if (url) {
        window.location.href = url;
      }
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div>
      <Button
        onClick={handleCheckout}
        loading={loading}
        disabled={loading || cartItems.length === 0}
        className="w-full"
        size="lg"
      >
        Checkout with Stripe
      </Button>
      {error && (
        <div className="mt-2 bg-red-50 text-red-600 p-3 rounded-lg text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
