
// src/app/products/list.page.ts
// Lista de productos con filtros avanzados (q, categoría, precios, ubicación y rango de fechas)
import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/services/api.service';


// Angular Material
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatButtonModule } from '@angular/material/button';
import { MatNativeDateModule } from '@angular/material/core';

@Component({
  standalone: true,
  selector: 'app-products-list',
  imports: [
    CommonModule, FormsModule, RouterLink,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatDatepickerModule, MatButtonModule, MatNativeDateModule
  ],
template: `
  <div class="container">
    <h1 style="margin-bottom: 12px;">Explora productos</h1>

    <!-- Panel de filtros -->
    <div class="card" style="padding:14px; margin-bottom: 16px;">
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; align-items:end;">
        <mat-form-field appearance="outline">
          <mat-label>Buscar</mat-label>
          <input matInput [(ngModel)]="q" (keyup.enter)="search()" placeholder="Nombre / palabra clave">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Categoría</mat-label>
          <mat-select [(ngModel)]="categoryId">
            <mat-option [value]="null">Todas</mat-option>
            <mat-option *ngFor="let c of categories()" [value]="c.id">{{ c.name }}</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Ubicación</mat-label>
          <input matInput [(ngModel)]="location" placeholder="Ciudad / zona">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Precio mínimo (día)</mat-label>
          <input matInput type="number" [(ngModel)]="minPrice" (keypress)="onlyDigits($event)">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Precio máximo (día)</mat-label>
          <input matInput type="number" [(ngModel)]="maxPrice" (keypress)="onlyDigits($event)">
        </mat-form-field>

        <mat-form-field appearance="outline" style="grid-column: 1 / -1;">
          <mat-label>Rango de fechas</mat-label>
          <mat-date-range-input [rangePicker]="picker">
            <input matStartDate placeholder="Inicio" [(ngModel)]="startDateObj">
            <input matEndDate placeholder="Fin" [(ngModel)]="endDateObj">
          </mat-date-range-input>
          <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
          <mat-date-range-picker #picker></mat-date-range-picker>
        </mat-form-field>

        <div style="display:flex; gap:10px; grid-column: 1 / -1; flex-wrap:wrap;">
          <button mat-raised-button color="primary" (click)="search()">Aplicar filtros</button>
          <button mat-stroked-button (click)="clear()">Limpiar</button>
        </div>
      </div>
    </div>

    <!-- Grid de resultados -->
    <div *ngIf="items().length === 0" style="opacity:.7;">Sin resultados con esos filtros.</div>

    <div class="grid">
      <a *ngFor="let p of items()" [routerLink]="['/products', p.id]" class="card"
         style="display:block; padding:12px; text-decoration:none; color:inherit;">
        <img
          class="thumb"
          [src]="p.images?.length ? file(p.images[0].url) : 'https://via.placeholder.com/640x480?text=Producto'"
          [alt]="p.name"
        />

        <h3 style="margin:10px 0 6px 0;">{{ p.name }}</h3>
        <div style="color:var(--muted); min-height: 40px;">{{ p.description }}</div>

        <div style="display:flex; align-items:center; justify-content:space-between; margin-top:10px;">
          <span class="badge">MXN {{ p.pricePerDay | number:'1.0-0' }} / día</span>
          <span *ngIf="p.location" style="font-size:12px; color:var(--muted)">{{ p.location }}</span>
        </div>

        <div *ngIf="p.category?.name" style="margin-top:8px;">
          <span class="badge">{{ p.category.name }}</span>
        </div>
      </a>
    </div>
  </div>
`

})
export class ProductsListPage {
  private api = inject(ApiService);

  // Filtros
  q = '';
  categoryId: number | null = null;
  location = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  startDateObj: Date | null = null;
  endDateObj: Date | null = null;
  

  // Datos
  categories = signal<any[]>([]);
  items = signal<any[]>([]);
file = (u: string) => this.api.fileUrl(u);

  constructor() {
    // Cargar categorías para el select
    this.api.getCategories().subscribe((cs: any) => this.categories.set(cs));
    // Primera carga
    this.search();
  }

  onlyDigits(e: KeyboardEvent) {
    const allowed = /[0-9]/;
    if (!allowed.test(e.key) && e.key !== 'Backspace' && e.key !== 'Tab') {
      e.preventDefault();
    }
  }

  private toISO(d: Date | null): string | undefined {
    if (!d) return undefined;
    const y = d.getFullYear();
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  clear() {
    this.q = '';
    this.categoryId = null;
    this.location = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.startDateObj = null;
    this.endDateObj = null;
    this.search();
  }

  search() {
    const params: any = {};
    if (this.q) params.q = this.q;
    if (this.categoryId != null) params.categoryId = this.categoryId;
    if (this.location) params.location = this.location;
    if (this.minPrice != null) params.minPrice = this.minPrice;
    if (this.maxPrice != null) params.maxPrice = this.maxPrice;
    const start = this.toISO(this.startDateObj);
    const end = this.toISO(this.endDateObj);
    if (start && end) { params.startDate = start; params.endDate = end; }

    this.api.getProducts(params).subscribe((res: any) => {
      const data = Array.isArray(res) ? res : (res?.data ?? []);
      this.items.set(data);
    });
  }
}
