// src/app/products/detail.page.ts
// Detalle + calendario + reseñas (modo abierto) + galería de imágenes

import { Component, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { ApiService } from '../core/services/api.service';
import { ToastrService } from 'ngx-toastr';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';

// Angular Material (standalone components)
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatNativeDateModule } from '@angular/material/core';

type Availability = { id: number; startDate: string; endDate: string; isAvailable: boolean };

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatInputModule,
    MatButtonModule,
    MatNativeDateModule,
  ],
  template: `
  <div class="container" style="max-width: 960px; margin: 20px auto; padding: 16px;">
    <a routerLink="/">← Volver</a>

    <h1 style="margin: 12px 0 4px 0;">{{ product()?.name || 'Producto' }}</h1>
    <p style="margin: 0 0 16px 0; opacity: .8;">
      {{ product()?.description }}
    </p>

    <!-- ====================== Galería de imágenes ====================== -->
    <div *ngIf="product()?.images?.length" style="display:grid; gap:10px; margin: 8px 0 16px 0;">
      <div class="card" style="border-radius:10px;overflow:hidden;display:flex;align-items:center;justify-content:center;height:320px;background:#fff;">
        <img
          [src]="file(activeImg() || product()?.images?.[0]?.url)"
          [alt]="product()?.name"
          style="max-width:100%;max-height:100%;"
        />
      </div>

      <div style="display:flex;gap:8px;overflow:auto;padding-bottom:4px;">
        <img
          *ngFor="let img of product()?.images"
          [src]="file(img.url)"
          (click)="activeImg.set(img.url)"
          [style.opacity]="(activeImg()===img.url)?'1':'0.6'"
          style="width:80px;height:80px;object-fit:cover;border:2px solid #eee;border-radius:8px;cursor:pointer;background:#fff;"
        />
      </div>
    </div>
    <!-- ================================================================ -->

    <div style="display: grid; grid-template-columns: 1fr; gap: 16px;">
      <div>
        <strong>Precio por día:</strong> {{ product()?.pricePerDay | number:'1.0-0' }}
        <span *ngIf="product()?.location"> · <strong>Ubicación:</strong> {{ product()?.location }}</span>
      </div>

      <div>
        <!-- Calendario de rango -->
        <mat-form-field appearance="outline" style="width: 100%;">
          <mat-label>Rango de renta</mat-label>
          <mat-date-range-input [rangePicker]="picker" [dateFilter]="dateFilter">
            <input matStartDate placeholder="Inicio" [formControl]="startCtrl">
            <input matEndDate placeholder="Fin" [formControl]="endCtrl">
          </mat-date-range-input>
          <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
          <mat-date-range-picker #picker></mat-date-range-picker>
          <mat-hint>Los días deshabilitados no están disponibles</mat-hint>
        </mat-form-field>
      </div>

      <div style="display:flex; gap: 12px;">
        <button mat-raised-button color="primary" (click)="rent()" [disabled]="!canRent()">
          Solicitar renta
        </button>
        <button mat-stroked-button color="basic" (click)="clearSelection()">Limpiar</button>
      </div>

      <div *ngIf="blockedSummary().length">
        <h3>Fechas no disponibles</h3>
        <ul>
          <li *ngFor="let r of blockedSummary()">
            {{ r }}
          </li>
        </ul>
      </div>

      <!-- ====================== Reseñas ====================== -->
      <div style="margin-top:16px; padding-top:12px; border-top:1px solid #eee;">
        <h3 style="margin:0 0 8px 0;">Calificaciones</h3>

        <div *ngIf="summary().count === 0" style="opacity:.7;">Aún no hay reseñas.</div>
        <div *ngIf="summary().count > 0" style="margin-bottom:10px;">
          <strong>{{ summary().average }}</strong>/5 · {{ summary().count }} reseña(s)
          <div [innerHTML]="stars(Math.round(summary().average))"></div>
        </div>

        <!-- Formulario de reseña (cualquier usuario autenticado) -->
        <div *ngIf="canReviewFlag()"
             class="card"
             style="border:1px solid #ddd; border-radius:12px; padding:12px; margin-bottom:12px; background:#fff;">
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <label>Tu calificación:</label>
            <select [(ngModel)]="newRating">
              <option [ngValue]="null">Selecciona</option>
              <option *ngFor="let n of [1,2,3,4,5]" [ngValue]="n">{{ n }}</option>
            </select>
          </div>
          <div style="margin-top:8px;">
            <textarea [(ngModel)]="newComment" rows="3" style="width:100%;" placeholder="Comentario (opcional)"></textarea>
          </div>
          <button (click)="submitReview()"
                  class="btn btn-primary"
                  style="margin-top:8px;">
            Enviar reseña
          </button>
        </div>

        <div *ngIf="!canReviewFlag()" style="opacity:.7; font-size:14px; margin-bottom:8px;">
          Inicia sesión para escribir una reseña.
        </div>

        <!-- Lista de reseñas -->
        <div *ngFor="let r of reviews()" class="card" style="border:1px solid #eee; border-radius:12px; padding:10px; margin-top:8px; background:#fff;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong>{{ r.reviewer?.email }}</strong>
            <span class="badge" style="background:#f59e0b;">&nbsp;{{ r.rating }}/5&nbsp;</span>
            <span [innerHTML]="stars(r.rating)"></span>
          </div>
          <div *ngIf="r.comment" style="opacity:.9; margin-top:4px;">{{ r.comment }}</div>
          <div style="opacity:.6; font-size:12px; margin-top:4px;">{{ r.createdAt | date:'medium' }}</div>
        </div>
      </div>
      <!-- ===================================================== -->
    </div>
  </div>
  `
})
export class ProductDetailPage {
  // Dependencias
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  private toast = inject(ToastrService);
  private router = inject(Router);
  public Math = Math;   // 👈 agrega esta línea

  // SSR-safe
  private isBrowser = typeof window !== 'undefined';

  // Estado principal
  product = signal<any | null>(null);
  ranges = signal<Availability[]>([]);

  // Galería
  activeImg = signal<string | null>(null);
  file = (u: string) => this.api.fileUrl(u);

  // Reseñas
  reviews = signal<any[]>([]);
  summary = signal<{ average: number; count: number }>({ average: 0, count: 0 });
  canReviewFlag = signal(false); // ⇠ se setea por token (modo abierto)
  newRating: number | null = null;
  newComment = '';

  // Controles de fecha (DateRange)
  startCtrl = new FormControl<Date | null>(null);
  endCtrl = new FormControl<Date | null>(null);

  constructor() {
    effect(() => {
      const id = Number(this.route.snapshot.paramMap.get('id'));
      if (!id) return;

      // Token → mostrar formulario (sin canReview backend)
      const hasToken = this.isBrowser && !!localStorage.getItem('access_token');
      this.canReviewFlag.set(hasToken);

      // Detalle del producto
      this.api.getProduct(id).subscribe((p: any) => {
        this.product.set(p);
        const first = p?.images?.[0]?.url;
        if (first) this.activeImg.set(first);
      });

      // Disponibilidad (rangos bloqueados)
      this.api.getAvailability(id).subscribe((list: any) => {
        const blocked = (list as Availability[]).filter(x => x.isAvailable === false);
        this.ranges.set(blocked);
      });

      // Reseñas y resumen
      this.api.getProductReviews(id).subscribe((rs: any) => this.reviews.set(rs));
      this.api.getReviewSummary(id).subscribe((s: any) => this.summary.set(s));
    });
  }

  // Estrellitas
  stars(n: number) {
    const full = '★'.repeat(Math.max(0, Math.min(5, n || 0)));
    const empty = '☆'.repeat(5 - full.length);
    return `${full}${empty}`;
  }

  // Deshabilitar fechas no disponibles en el datepicker
  dateFilter = (d: Date | null) => {
    if (!d) return false;

    const y = d.getFullYear();
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    const iso = `${y}-${m}-${day}`;

    const today = new Date(); today.setHours(0,0,0,0);
    const thisDay = new Date(y, d.getMonth(), d.getDate());
    if (thisDay < today) return false;

    for (const r of this.ranges()) {
      if (!(iso < r.startDate || iso > r.endDate)) {
        return false;
      }
    }
    return true;
  };

  canRent() {
    return !!(this.product() && this.startCtrl.value && this.endCtrl.value);
  }

  clearSelection() {
    this.startCtrl.setValue(null);
    this.endCtrl.setValue(null);
  }

  private toISO(date: Date): string {
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  rent() {
    if (!this.canRent()) return;

    const productId = Number(this.route.snapshot.paramMap.get('id'));
    const startDate = this.toISO(this.startCtrl.value!);
    const endDate = this.toISO(this.endCtrl.value!);

    this.api.createRental({ productId, startDate, endDate }).subscribe({
      next: (r: any) => {
        this.toast.success('Solicitud enviada ✅');
        this.clearSelection();
        if (r?.id) {
          this.router.navigate(['/chat', r.id]);
        } else {
          this.router.navigate(['/rentals/mine']);
        }
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo crear la solicitud';
        this.toast.error(Array.isArray(msg) ? msg.join(', ') : msg);
      }
    });
  }

  submitReview() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!this.newRating) {
      this.toast.error('Selecciona una calificación');
      return;
    }
    this.api.createReview({ productId: id, rating: this.newRating, comment: this.newComment }).subscribe({
      next: () => {
        this.toast.success('¡Gracias por tu reseña!');
        this.newRating = null;
        this.newComment = '';
        this.api.getProductReviews(id).subscribe((rs: any) => this.reviews.set(rs));
        this.api.getReviewSummary(id).subscribe((s: any) => this.summary.set(s));
        // Mantener visible para permitir editar otra reseña NO tiene sentido (única por producto).
        this.canReviewFlag.set(false);
      },
      error: (e) => {
        const msg = e?.error?.message || 'No se pudo enviar la reseña';
        this.toast.error(Array.isArray(msg) ? msg.join(', ') : msg);
      }
    });
  }

  blockedSummary = computed(() => {
    return this.ranges().map(r => `${r.startDate} → ${r.endDate}`);
  });
}
