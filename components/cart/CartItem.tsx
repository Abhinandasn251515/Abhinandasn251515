import Image from 'next/image';
import { CartItem as CartItemType } from '@/types/cart';
import { formatPrice } from '@/lib/utils';
import Button from '@/components/ui/Button';

interface CartItemProps {
  item: CartItemType;
  onRemove: (productId: string) => void;
  removing?: boolean;
}

export default function CartItem({ item, onRemove, removing = false }: CartItemProps) {
  return (
    <div className="flex items-center space-x-4 py-4 border-b">
      <div className="relative w-20 h-20 bg-gray-200 rounded flex-shrink-0">
        {item.thumbnailUrl ? (
          <Image
            src={item.thumbnailUrl}
            alt={item.title}
            fill
            className="object-cover rounded"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400 text-xs">
            No Image
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-gray-900 truncate">{item.title}</h4>
        <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
        <p className="text-lg font-semibold text-gray-900 mt-1">
          {formatPrice(item.price)}
        </p>
      </div>

      <Button
        variant="danger"
        size="sm"
        onClick={() => onRemove(item.productId)}
        loading={removing}
        disabled={removing}
      >
        Remove
      </Button>
    </div>
  );
}
