import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/types/product';
import { formatPrice } from '@/lib/utils';
import Button from '@/components/ui/Button';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { currentUser } = useAuth();
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!currentUser) {
      setMessage('Please login to add to cart');
      return;
    }

    setAdding(true);
    setMessage('');

    try {
      await addToCart({
        productId: product.id,
        title: product.title,
        price: product.price,
        thumbnailUrl: product.thumbnailUrl,
        quantity: 1,
      });
      setMessage('Added to cart!');
      setTimeout(() => setMessage(''), 2000);
    } catch (error: any) {
      setMessage(error.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  return (
    <Link href={`/products/${product.id}`}>
      <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden cursor-pointer">
        <div className="relative h-48 bg-gray-200">
          {product.thumbnailUrl ? (
            <Image
              src={product.thumbnailUrl}
              alt={product.title}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              No Image
            </div>
          )}
        </div>

        <div className="p-4">
          <span className="text-xs font-semibold text-blue-600 uppercase">
            {product.category}
          </span>
          <h3 className="text-lg font-semibold text-gray-900 mt-1 line-clamp-2">
            {product.title}
          </h3>
          <p className="text-gray-600 text-sm mt-2 line-clamp-2">{product.description}</p>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-2xl font-bold text-gray-900">
              {formatPrice(product.price)}
            </span>
            <div className="flex items-center text-yellow-500">
              <span className="text-sm mr-1">★</span>
              <span className="text-sm text-gray-600">
                {product.averageRating > 0 ? product.averageRating.toFixed(1) : 'New'}
              </span>
            </div>
          </div>

          <div className="mt-4">
            <Button
              onClick={handleAddToCart}
              loading={adding}
              disabled={adding}
              className="w-full"
              size="sm"
            >
              Add to Cart
            </Button>
            {message && (
              <p className={`text-xs mt-2 text-center ${message.includes('Failed') || message.includes('login') ? 'text-red-600' : 'text-green-600'}`}>
                {message}
              </p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
