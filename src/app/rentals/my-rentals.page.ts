import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../core/services/api.service';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-my-rentals',
  imports: [CommonModule, RouterLink],
  template: `
  <div style="max-width: 960px; margin: 20px auto; padding: 16px;">
    <h1>Mis rentas</h1>

    <div *ngIf="items().length === 0" style="opacity:.75;">Aún no tienes rentas.</div>

    <div *ngFor="let r of items()" style="border:1px solid #ddd; border-radius:8px; padding:12px; margin-top:12px;">
      <div style="display:flex; justify-content:space-between; gap:12px; flex-wrap: wrap;">
        <div>
            <img *ngIf="r.product?.images?.length" [src]="file(r.product.images[0].url)"
     style="width:96px;height:72px;object-fit:cover;border-radius:6px;border:1px solid #eee;margin-right:8px;">

          <div><strong>Producto:</strong> <a [routerLink]="['/products', r.product?.id]">{{ r.product?.name }}</a></div>
          <div><strong>Rango:</strong> {{ r.startDate }} → {{ r.endDate }}</div>
          <div><strong>Estado:</strong> <span [style]="statusStyle(r.status)">{{ r.status }}</span></div>
          <div><strong>Total:</strong> {{ r.totalPrice | currency:'MXN':'symbol-narrow':'1.0-0' }}</div>
          <a [routerLink]="['/chat', r.id]" style="display:inline-block; margin-top:6px; text-decoration:none;">💬 Chat</a>
        </div>
      </div>
    </div>
  </div>
  `
})
export class MyRentalsPage {
  items = signal<any[]>([]);

  constructor(private api: ApiService) { this.load(); }
file = (u: string) => this.api.fileUrl(u);

  load() {
    this.api.getMyRentals().subscribe((res: any) => this.items.set(res || []));
  }

  statusStyle(status: string) {
    const base = 'padding:2px 8px;border-radius:12px;';
    if (status === 'PENDING') return base + 'background:#fff3cd;border:1px solid #ffeeba;';
    if (status === 'APPROVED') return base + 'background:#c8e6c9;border:1px solid #a5d6a7;';
    if (status === 'REJECTED') return base + 'background:#ffcdd2;border:1px solid #ef9a9a;';
    if (status === 'RETURNED') return base + 'background:#e0e0e0;border:1px solid #bdbdbd;';
    return base + 'background:#eee;';
  }
}
