'use client';

import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Link from 'next/link';

export default function DashboardPage() {
  const { currentUser, userProfile, loading } = useAuth();
  const router = useRouter();

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    router.push('/login');
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Profile Card */}
        <Card>
          <h2 className="text-xl font-bold mb-4">Profile</h2>
          <div className="space-y-2">
            <p><span className="font-semibold">Name:</span> {userProfile?.displayName || 'N/A'}</p>
            <p><span className="font-semibold">Email:</span> {currentUser.email}</p>
            <p><span className="font-semibold">Role:</span> {userProfile?.role || 'customer'}</p>
          </div>
        </Card>

        {/* Quick Actions */}
        <Card>
          <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link href="/">
              <Button variant="outline" className="w-full">
                Browse Products
              </Button>
            </Link>
            <Link href="/cart">
              <Button variant="outline" className="w-full">
                View Cart
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      {/* Purchases Section */}
      <Card>
        <h2 className="text-xl font-bold mb-4">My Purchases</h2>
        <div className="text-center py-12 text-gray-500">
          <p>No purchases yet. Start shopping to see your purchases here!</p>
          <Link href="/">
            <Button className="mt-4">Browse Products</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
