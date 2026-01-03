'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { useProduct } from '@/hooks/useProducts';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { formatPrice } from '@/lib/utils';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;
  const { product, loading, error } = useProduct(productId);
  const { addToCart } = useCart();
  const { currentUser } = useAuth();
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');

  const handleAddToCart = async () => {
    if (!currentUser) {
      router.push('/login');
      return;
    }

    if (!product) return;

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
      setTimeout(() => router.push('/cart'), 1500);
    } catch (error: any) {
      setMessage(error.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <div className="text-center py-12">
            <p className="text-red-600 mb-4">{error || 'Product not found'}</p>
            <Button onClick={() => router.push('/')}>Back to Home</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Product Image */}
        <div className="relative h-96 lg:h-[500px] bg-gray-200 rounded-lg overflow-hidden">
          {product.thumbnailUrl ? (
            <Image
              src={product.thumbnailUrl}
              alt={product.title}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              No Image Available
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          <span className="inline-block px-3 py-1 text-xs font-semibold text-blue-600 bg-blue-100 rounded-full uppercase mb-4">
            {product.category}
          </span>

          <h1 className="text-4xl font-bold text-gray-900 mb-4">{product.title}</h1>

          <div className="flex items-center mb-6">
            <div className="flex items-center text-yellow-500 mr-2">
              <span className="text-xl">★</span>
              <span className="ml-1 text-gray-700">
                {product.averageRating > 0 ? product.averageRating.toFixed(1) : 'New'}
              </span>
            </div>
            <span className="text-gray-500">({product.reviewCount} reviews)</span>
          </div>

          <div className="text-4xl font-bold text-gray-900 mb-6">
            {formatPrice(product.price)}
          </div>

          <div className="prose prose-sm max-w-none mb-8">
            <p className="text-gray-700">{product.description}</p>
          </div>

          <div className="space-y-4">
            <Button
              onClick={handleAddToCart}
              loading={adding}
              disabled={adding}
              className="w-full"
              size="lg"
            >
              Add to Cart
            </Button>

            {message && (
              <div
                className={`text-center p-3 rounded-lg ${
                  message.includes('Failed')
                    ? 'bg-red-50 text-red-600'
                    : 'bg-green-50 text-green-600'
                }`}
              >
                {message}
              </div>
            )}
          </div>

          {/* Additional Info */}
          <div className="mt-8 pt-8 border-t">
            <h3 className="font-semibold text-gray-900 mb-4">Product Details</h3>
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-gray-600">Category:</dt>
                <dd className="font-medium">{product.category}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-600">File Type:</dt>
                <dd className="font-medium">{product.fileType}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-600">Downloads:</dt>
                <dd className="font-medium">{product.purchaseCount}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
