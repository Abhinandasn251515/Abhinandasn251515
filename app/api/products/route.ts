import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase/config';
import { collection, getDocs, addDoc, query, where, orderBy, serverTimestamp } from 'firebase/firestore';

// GET /api/products - Fetch all products with filters
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category');
    const status = searchParams.get('status') || 'published';
    const sort = searchParams.get('sort') || 'newest';

    const productsRef = collection(db, 'products');
    let q = query(productsRef, where('status', '==', status));

    if (category) {
      q = query(q, where('category', '==', category));
    }

    // Apply sorting
    if (sort === 'newest') {
      q = query(q, orderBy('createdAt', 'desc'));
    } else if (sort === 'price-asc') {
      q = query(q, orderBy('price', 'asc'));
    } else if (sort === 'price-desc') {
      q = query(q, orderBy('price', 'desc'));
    } else if (sort === 'rating') {
      q = query(q, orderBy('averageRating', 'desc'));
    }

    const querySnapshot = await getDocs(q);
    const products = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

// POST /api/products - Create new product (admin only)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      description,
      price,
      category,
      thumbnailUrl,
      fileUrl,
      fileType,
      fileSize,
      status = 'draft',
      featured = false,
    } = body;

    // Validation
    if (!title || title.length < 3 || title.length > 200) {
      return NextResponse.json(
        { error: 'Title must be between 3 and 200 characters' },
        { status: 400 }
      );
    }

    if (!description || description.length < 10) {
      return NextResponse.json(
        { error: 'Description must be at least 10 characters' },
        { status: 400 }
      );
    }

    if (!price || price <= 0) {
      return NextResponse.json(
        { error: 'Price must be greater than 0' },
        { status: 400 }
      );
    }

    if (!['ebook', 'course', 'download'].includes(category)) {
      return NextResponse.json(
        { error: 'Invalid category' },
        { status: 400 }
      );
    }

    const productsRef = collection(db, 'products');
    const docRef = await addDoc(productsRef, {
      title,
      description,
      price,
      category,
      thumbnailUrl,
      fileUrl,
      fileType,
      fileSize,
      status,
      featured,
      averageRating: 0,
      reviewCount: 0,
      purchaseCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return NextResponse.json(
      { id: docRef.id, message: 'Product created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
}
