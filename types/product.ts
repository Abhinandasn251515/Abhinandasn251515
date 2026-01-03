export type ProductCategory = 'ebook' | 'course' | 'download';
export type ProductStatus = 'published' | 'draft' | 'deleted';

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  category: ProductCategory;
  thumbnailUrl: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  status: ProductStatus;
  featured: boolean;
  averageRating: number;
  reviewCount: number;
  purchaseCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductInput {
  title: string;
  description: string;
  price: number;
  category: ProductCategory;
  thumbnailUrl: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  status?: ProductStatus;
  featured?: boolean;
}

export interface UpdateProductInput extends Partial<CreateProductInput> {
  id: string;
}
