'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/hooks/useCart';
import { formatPrice } from '@/lib/utils';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import CartItem from './CartItem';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartModal({ isOpen, onClose }: CartModalProps) {
  const router = useRouter();
  const { cartItems, subtotal, removeFromCart } = useCart();
  const [removingId, setRemovingId] = useState<string | null>(null);

  const handleRemove = async (productId: string) => {
    setRemovingId(productId);
    try {
      await removeFromCart(productId);
    } catch (error) {
      console.error('Error removing item:', error);
    } finally {
      setRemovingId(null);
    }
  };

  const handleCheckout = () => {
    onClose();
    router.push('/checkout');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Shopping Cart" size="lg">
      {cartItems.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500 mb-4">Your cart is empty</p>
          <Button onClick={onClose}>Continue Shopping</Button>
        </div>
      ) : (
        <>
          <div className="max-h-96 overflow-y-auto">
            {cartItems.map((item) => (
              <CartItem
                key={item.productId}
                item={item}
                onRemove={handleRemove}
                removing={removingId === item.productId}
              />
            ))}
          </div>

          <div className="mt-6 border-t pt-4">
            <div className="flex justify-between items-center text-lg font-semibold">
              <span>Subtotal:</span>
              <span>{formatPrice(subtotal)}</span>
            </div>

            <div className="mt-6 space-y-3">
              <Button onClick={handleCheckout} className="w-full">
                Proceed to Checkout
              </Button>
              <Button onClick={onClose} variant="outline" className="w-full">
                Continue Shopping
              </Button>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}
