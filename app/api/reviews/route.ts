import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase/config';
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  doc,
  getDoc,
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';

// POST /api/reviews - Submit product review
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, userId, userName, rating, comment = '' } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'User authentication required' },
        { status: 401 }
      );
    }

    // Validation
    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    if (comment && comment.length > 500) {
      return NextResponse.json(
        { error: 'Comment must be 500 characters or less' },
        { status: 400 }
      );
    }

    // Check if user already reviewed this product
    const reviewsRef = collection(db, 'reviews');
    const existingQuery = query(
      reviewsRef,
      where('productId', '==', productId),
      where('userId', '==', userId)
    );
    const existingReviews = await getDocs(existingQuery);

    if (!existingReviews.empty) {
      return NextResponse.json(
        { error: 'You have already reviewed this product' },
        { status: 400 }
      );
    }

    // Create review
    await addDoc(reviewsRef, {
      productId,
      userId,
      userName,
      rating,
      comment,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Update product rating
    const allReviewsQuery = query(reviewsRef, where('productId', '==', productId));
    const allReviews = await getDocs(allReviewsQuery);

    const ratings = allReviews.docs.map(doc => doc.data().rating);
    const averageRating = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
    const reviewCount = ratings.length;

    const productRef = doc(db, 'products', productId);
    await updateDoc(productRef, {
      averageRating,
      reviewCount,
      updatedAt: serverTimestamp(),
    });

    return NextResponse.json({
      message: 'Review submitted successfully',
      averageRating,
      reviewCount,
    });
  } catch (error) {
    console.error('Error submitting review:', error);
    return NextResponse.json(
      { error: 'Failed to submit review' },
      { status: 500 }
    );
  }
}

// GET /api/reviews?productId=xxx - Fetch reviews for a product
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const productId = searchParams.get('productId');

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    const reviewsRef = collection(db, 'reviews');
    const q = query(
      reviewsRef,
      where('productId', '==', productId),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const reviews = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json(reviews);
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}
