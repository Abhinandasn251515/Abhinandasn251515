'use client';

import { useProducts } from '@/hooks/useProducts';
import ProductGrid from '@/components/products/ProductGrid';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function HomePage() {
  const { products, loading, error } = useProducts();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to DigiStore
        </h1>
        <p className="text-xl text-gray-600">
          Discover amazing digital products, ebooks, courses, and downloads
        </p>
      </div>

      {/* Products Section */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Featured Products</h2>
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-600">{error}</p>
          </div>
        ) : (
          <ProductGrid products={products} />
        )}
      </div>
    </div>
  );
}
