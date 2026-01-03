export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userPhotoUrl?: string;
  rating: number;
  comment?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateReviewInput {
  productId: string;
  rating: number;
  comment?: string;
}
