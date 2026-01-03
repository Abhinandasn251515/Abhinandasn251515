import { useState, useEffect } from 'react';
import { Product, ProductCategory } from '@/types/product';
import { getDocuments, timestampToDate } from '@/lib/firebase/firestore';

export function useProducts(category?: ProductCategory, searchTerm?: string) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts();
  }, [category, searchTerm]);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);

    try {
      const constraints: Array<{ field: string; operator: any; value: any }> = [
        { field: 'status', operator: '==', value: 'published' },
      ];

      if (category) {
        constraints.push({ field: 'category', operator: '==', value: category });
      }

      let fetchedProducts = await getDocuments<any>(
        'products',
        constraints,
        'createdAt',
        'desc'
      );

      // Convert timestamps to dates
      fetchedProducts = fetchedProducts.map((p: any) => ({
        ...p,
        createdAt: timestampToDate(p.createdAt),
        updatedAt: timestampToDate(p.updatedAt),
      }));

      // Apply client-side search if searchTerm provided
      if (searchTerm && searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        fetchedProducts = fetchedProducts.filter(
          (p: Product) =>
            p.title.toLowerCase().includes(term) ||
            p.description.toLowerCase().includes(term)
        );
      }

      setProducts(fetchedProducts);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  return { products, loading, error, refetch: fetchProducts };
}

export function useProduct(productId: string) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  const fetchProduct = async () => {
    setLoading(true);
    setError(null);

    try {
      const docRef = await getDocuments<any>('products', [], undefined, 'desc');
      const foundProduct = docRef.find((p: any) => p.id === productId);

      if (foundProduct) {
        setProduct({
          ...foundProduct,
          createdAt: timestampToDate(foundProduct.createdAt),
          updatedAt: timestampToDate(foundProduct.updatedAt),
        });
      } else {
        setError('Product not found');
      }
    } catch (err) {
      console.error('Error fetching product:', err);
      setError('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  return { product, loading, error, refetch: fetchProduct };
}
