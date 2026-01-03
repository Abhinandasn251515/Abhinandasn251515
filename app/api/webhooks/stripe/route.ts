import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/config';
import { db } from '@/lib/firebase/config';
import { doc, updateDoc, collection, addDoc, setDoc, serverTimestamp } from 'firebase/firestore';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature');

    if (!signature) {
      return NextResponse.json(
        { error: 'No signature provided' },
        { status: 400 }
      );
    }

    // Verify webhook signature
    let event;
    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!
      );
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      );
    }

    // Handle different event types
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const orderId = session.metadata?.orderId;
        const userId = session.metadata?.userId;

        if (orderId) {
          // Update order status
          const orderRef = doc(db, 'orders', orderId);
          await updateDoc(orderRef, {
            paymentStatus: 'completed',
            stripeSessionId: session.id,
            completedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          // Create purchase records
          // Note: In production, fetch order details and create purchase records
          // for each item in the order

          // Clear user's cart
          if (userId) {
            const cartRef = doc(db, 'carts', userId);
            await setDoc(cartRef, {
              userId,
              items: [],
              subtotal: 0,
              updatedAt: serverTimestamp(),
            });
          }
        }
        break;
      }

      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        const orderId = paymentIntent.metadata?.orderId;
        const userId = paymentIntent.metadata?.userId;

        if (orderId) {
          const orderRef = doc(db, 'orders', orderId);
          await updateDoc(orderRef, {
            paymentStatus: 'completed',
            stripePaymentIntentId: paymentIntent.id,
            completedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          // Clear cart
          if (userId) {
            const cartRef = doc(db, 'carts', userId);
            await setDoc(cartRef, {
              userId,
              items: [],
              subtotal: 0,
              updatedAt: serverTimestamp(),
            });
          }
        }
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;
        const orderId = paymentIntent.metadata?.orderId;

        if (orderId) {
          const orderRef = doc(db, 'orders', orderId);
          await updateDoc(orderRef, {
            paymentStatus: 'failed',
            updatedAt: serverTimestamp(),
          });
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}
