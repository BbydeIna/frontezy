import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Root -> login primero
  { path: '', pathMatch: 'full', redirectTo: 'login' },

  // Login público
  { path: 'login', loadComponent: () => import('./auth/login.page').then(m => m.LoginPage) },

  // Productos (protegidos)
  { path: 'products', canActivate: [authGuard], loadComponent: () => import('./products/list.page').then(m => m.ProductsListPage) },
  { path: 'products/:id', canActivate: [authGuard], loadComponent: () => import('./products/detail.page').then(m => m.ProductDetailPage) },

  // Owner
  { path: 'owner/products', canActivate: [authGuard], loadComponent: () => import('./owner/myproducts').then(m => m.MyProductsPage) },
  { path: 'owner/products/new', canActivate: [authGuard], loadComponent: () => import('./owner/editproduct.page').then(m => m.EditProductPage) },
  { path: 'owner/products/:id/edit', canActivate: [authGuard], loadComponent: () => import('./owner/editproduct.page').then(m => m.EditProductPage) },
  { path: 'owner/products/:id/availability', canActivate: [authGuard], loadComponent: () => import('./owner/availability.page').then(m => m.AvailabilityPage) },

  // Rentas
  { path: 'rentals/mine', canActivate: [authGuard], loadComponent: () => import('./rentals/my-rentals.page').then(m => m.MyRentalsPage) }, // ← ajusta si tu archivo tiene guion
  { path: 'rentals/received', canActivate: [authGuard], loadComponent: () => import('./rentals/received.page').then(m => m.ReceivedRequestsPage) },

  // Chat
  { path: 'chat/:rentalId', canActivate: [authGuard], loadComponent: () => import('./chat/chat.page').then(m => m.ChatPage) },
 { path: 'profile', canActivate: [authGuard], loadComponent: () => import('./profile/profile.page').then(m => m.ProfilePage) },

  // Wildcard al final
  { path: '**', redirectTo: 'login' },

 
];
