import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase/config';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

// POST /api/cart/add - Add item to cart
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, productId, title, price, thumbnailUrl, quantity = 1 } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 401 }
      );
    }

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    // Get current cart
    const cartRef = doc(db, 'carts', userId);
    const cartSnap = await getDoc(cartRef);

    let items = [];
    if (cartSnap.exists()) {
      items = cartSnap.data().items || [];
    }

    // Check if product already in cart
    const existingItemIndex = items.findIndex((item: any) => item.productId === productId);

    if (existingItemIndex > -1) {
      return NextResponse.json(
        { error: 'Product already in cart' },
        { status: 400 }
      );
    }

    // Add new item
    items.push({
      productId,
      title,
      price,
      thumbnailUrl,
      quantity,
    });

    // Calculate subtotal
    const subtotal = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);

    // Update cart
    await setDoc(cartRef, {
      userId,
      items,
      subtotal,
      updatedAt: serverTimestamp(),
    });

    return NextResponse.json({
      message: 'Item added to cart',
      cart: { items, subtotal },
    });
  } catch (error) {
    console.error('Error adding to cart:', error);
    return NextResponse.json(
      { error: 'Failed to add item to cart' },
      { status: 500 }
    );
  }
}

// DELETE /api/cart/remove - Remove item from cart
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, productId } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 401 }
      );
    }

    const cartRef = doc(db, 'carts', userId);
    const cartSnap = await getDoc(cartRef);

    if (!cartSnap.exists()) {
      return NextResponse.json(
        { error: 'Cart not found' },
        { status: 404 }
      );
    }

    let items = cartSnap.data().items || [];
    items = items.filter((item: any) => item.productId !== productId);

    const subtotal = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);

    await setDoc(cartRef, {
      userId,
      items,
      subtotal,
      updatedAt: serverTimestamp(),
    });

    return NextResponse.json({
      message: 'Item removed from cart',
      cart: { items, subtotal },
    });
  } catch (error) {
    console.error('Error removing from cart:', error);
    return NextResponse.json(
      { error: 'Failed to remove item from cart' },
      { status: 500 }
    );
  }
}
