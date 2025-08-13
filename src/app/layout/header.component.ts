// src/app/layout/header.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-header',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="app-header">
      <div class="wrap">
        <a routerLink="/" class="brand">
          <span class="brand-dot">●</span> EzyRent
        </a>

        <nav class="nav" [class.open]="menuOpen">
          <a routerLink="/products" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Productos</a>
          <a routerLink="/owner/products" routerLinkActive="active">Mis productos</a>
          <a routerLink="/rentals/received" routerLinkActive="active">Solicitudes</a>
          <a routerLink="/rentals/mine" routerLinkActive="active">Mis rentas</a>
          <a routerLink="/profile" routerLinkActive="active">Perfil</a>
          <a (click)="logout()" class="logout">Salir</a>
          <a routerLink="/owner/products/new" class="cta">+ Publicar</a>
        </nav>

        <button class="burger" (click)="menuOpen = !menuOpen" aria-label="Abrir menú">☰</button>
      </div>
    </header>

    <style>
      .app-header{
        position: sticky; top: 0; z-index: 50;
        background: rgba(255,255,255,.8);
        backdrop-filter: blur(10px);
        border-bottom: 1px solid #eee;
      }
      .wrap{
        max-width: 1100px; margin: 0 auto; padding: 10px 16px;
        display: flex; gap: 12px; align-items: center;
      }
      .brand{
        font-weight: 800; text-decoration: none; font-size: 20px; letter-spacing: .3px;
        background: linear-gradient(90deg, #1e88e5, #8e24aa);
        -webkit-background-clip: text; background-clip: text; color: transparent;
      }
      .brand-dot{ color:#1e88e5; margin-right: 6px; }
      .nav{
        display: flex; gap: 14px; align-items: center; margin-left: auto;
      }
      .nav a{
        color: #374151; text-decoration: none; padding: 8px 10px;
        border-radius: 8px; font-weight: 500;
      }
      .nav a.active{ background: #eef2ff; }
      .nav .cta{
        background: #1e88e5; color: #fff; border-radius: 10px; padding: 8px 14px;
        box-shadow: 0 2px 6px rgba(30,136,229,.3);
      }
      .nav .logout{ color: #b91c1c; }
      .burger{
        display: none; margin-left: auto; border: none; background: transparent;
        font-size: 22px; line-height: 1; cursor: pointer; padding: 6px 8px; border-radius: 8px;
      }
      .burger:hover{ background: #f3f4f6; }

      @media (max-width: 768px){
        .nav{
          position: absolute; right: 16px; top: 56px;
          flex-direction: column; background: #fff; padding: 10px;
          border: 1px solid #eee; border-radius: 12px;
          box-shadow: 0 8px 24px rgba(0,0,0,.08);
          display: none; width: calc(100% - 32px);
        }
        .nav.open{ display: flex; }
        .burger{ display: block; }
      }
    </style>
  `
})
export class HeaderComponent {
  menuOpen = false;

  logout() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
      location.href = '/login';
    }
  }
}
