import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = 'http://localhost:3000';

  constructor(private http: HttpClient) {} // 👈 inyección por constructor

  login(body: { email: string; password: string }) {
    return this.http.post(`${this.base}/auth/login`, body);
  }
  register(body: { email: string; password: string; name?: string }) {
    return this.http.post(`${this.base}/auth/register`, body);
  }
  getProducts(params: any) {
    return this.http.get(`${this.base}/products`, { params });
  }
  getProduct(id: number) {
    return this.http.get(`${this.base}/products/${id}`);
  }
  getAvailability(productId: number) {
    return this.http.get(`${this.base}/availability/${productId}`);
  }
  createRental(body: { productId: number; startDate: string; endDate: string }) {
    return this.http.post(`${this.base}/rentals`, body);
  }
  getReceivedRequests() {
    return this.http.get(`${this.base}/rentals/received`);
  }
  approveRental(id: number) {
    return this.http.patch(`${this.base}/rentals/${id}/approve`, {});
  }
  rejectRental(id: number) {
    return this.http.patch(`${this.base}/rentals/${id}/reject`, {});
  }
  getMyRentals() {
    return this.http.get(`${this.base}/rentals/mine`);
  }
  markReturned(id: number) {
    return this.http.patch(`${this.base}/rentals/${id}/return`, {});
  }
  getCategories() {
    return this.http.get(`${this.base}/categories`);
  }
  getMyProducts() {
    return this.http.get(`${this.base}/products/mine/all`);
  }
  createProduct(body: any) {
    return this.http.post(`${this.base}/products`, body);
  }
  updateProduct(id: number, body: any) {
    return this.http.patch(`${this.base}/products/${id}`, body);
  }
  deleteProduct(id: number) {
    return this.http.delete(`${this.base}/products/${id}`);
  }
  createAvailability(productId: number, body: { startDate: string; endDate: string; isAvailable: boolean }) {
    return this.http.post(`${this.base}/availability/${productId}`, body);
  }
  // Reseñas
getProductReviews(productId: number) {
  return this.http.get(`${this.base}/reviews/product/${productId}`);
}
getReviewSummary(productId: number) {
  return this.http.get(`${this.base}/reviews/product/${productId}/summary`);
}
canReview(productId: number) {
  return this.http.get(`${this.base}/reviews/can-review`, { params: { productId } as any });
}
createReview(body: { productId: number; rating: number; comment?: string }) {
  return this.http.post(`${this.base}/reviews`, body);
}
// Chat
getChatMessages(rentalId: number) {
  return this.http.get(`${this.base}/chat/${rentalId}/messages`);
}
getReviews(productId: number) {
  return this.http.get(`${this.base}/reviews/product/${productId}`);
}
getRental(id: number) { return this.http.get(`${this.base}/rentals/${id}`); }

getMyUser() {
  return this.http.get(`${this.base}/users/me`);
}
updateMyProfile(dto: any) {
  return this.http.put(`${this.base}/users/me/profile`, dto);
}

// src/app/core/services/api.service.ts
uploadProductImages(productId: number, files: File[]) {
  const form = new FormData();
  files.forEach(f => form.append('files', f));
  return this.http.post(`${this.base}/products/${productId}/images`, form);
}

deleteProductImage(imageId: number) {
  return this.http.delete(`${this.base}/products/images/${imageId}`);
}
fileUrl(u: string) {
  if (!u) return '';
  return u.startsWith('http') ? u : `${this.base}${u}`;
}


}
