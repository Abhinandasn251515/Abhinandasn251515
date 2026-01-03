import { useState, useEffect } from 'react';
import { Order } from '@/types/order';
import { getDocuments, timestampToDate } from '@/lib/firebase/firestore';
import { useAuth } from './useAuth';

export function useOrders() {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      fetchOrders();
    } else {
      setOrders([]);
      setLoading(false);
    }
  }, [currentUser]);

  const fetchOrders = async () => {
    if (!currentUser) return;

    setLoading(true);
    setError(null);

    try {
      let fetchedOrders = await getDocuments<any>(
        'orders',
        [{ field: 'userId', operator: '==', value: currentUser.uid }],
        'createdAt',
        'desc'
      );

      // Convert timestamps to dates
      fetchedOrders = fetchedOrders.map((o: any) => ({
        ...o,
        createdAt: timestampToDate(o.createdAt),
        completedAt: timestampToDate(o.completedAt),
      }));

      setOrders(fetchedOrders);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  return { orders, loading, error, refetch: fetchOrders };
}

export function useOrder(orderId: string) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const fetchOrder = async () => {
    setLoading(true);
    setError(null);

    try {
      const orders = await getDocuments<any>('orders', [], 'createdAt', 'desc');
      const foundOrder = orders.find((o: any) => o.id === orderId);

      if (foundOrder) {
        setOrder({
          ...foundOrder,
          createdAt: timestampToDate(foundOrder.createdAt),
          completedAt: timestampToDate(foundOrder.completedAt),
        });
      } else {
        setError('Order not found');
      }
    } catch (err) {
      console.error('Error fetching order:', err);
      setError('Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  return { order, loading, error, refetch: fetchOrder };
}
