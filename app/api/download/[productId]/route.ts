import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase/config';
import { collection, query, where, getDocs, doc, getDoc, updateDoc, increment } from 'firebase/firestore';

export async function GET(
  request: NextRequest,
  { params }: { params: { productId: string } }
) {
  try {
    const productId = params.productId;
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'User authentication required' },
        { status: 401 }
      );
    }

    // Check if user has purchased this product
    const purchasesRef = collection(db, 'purchases');
    const purchaseQuery = query(
      purchasesRef,
      where('userId', '==', userId),
      where('productId', '==', productId)
    );
    const purchaseSnapshot = await getDocs(purchaseQuery);

    if (purchaseSnapshot.empty) {
      return NextResponse.json(
        { error: 'You have not purchased this product' },
        { status: 403 }
      );
    }

    // Get product details
    const productRef = doc(db, 'products', productId);
    const productSnap = await getDoc(productRef);

    if (!productSnap.exists()) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    const product = productSnap.data();
    const fileUrl = product.fileUrl;

    if (!fileUrl) {
      return NextResponse.json(
        { error: 'Download file not available' },
        { status: 404 }
      );
    }

    // Update download count
    const purchaseDoc = purchaseSnapshot.docs[0];
    await updateDoc(purchaseDoc.ref, {
      downloadCount: increment(1),
      lastDownloadedAt: new Date(),
    });

    // In production, generate Firebase Storage signed URL here
    // For now, return the file URL
    return NextResponse.json({
      downloadUrl: fileUrl,
      expiresAt: new Date(Date.now() + 3600000).toISOString(), // 1 hour
      fileName: product.title,
      fileType: product.fileType,
    });
  } catch (error) {
    console.error('Error generating download URL:', error);
    return NextResponse.json(
      { error: 'Failed to generate download URL' },
      { status: 500 }
    );
  }
}
