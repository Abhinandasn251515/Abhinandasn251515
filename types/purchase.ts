export interface Purchase {
  id: string;
  userId: string;
  productId: string;
  orderId: string;
  downloadCount: number;
  purchasedAt: Date;
  lastDownloadedAt?: Date;
}
