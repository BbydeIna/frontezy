import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../core/services/api.service';
import { ToastrService } from 'ngx-toastr';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-received-requests',
  imports: [CommonModule, RouterLink],
  template: `
  <div style="max-width: 960px; margin: 20px auto; padding: 16px;">
    <h1>Solicitudes recibidas</h1>
    <div *ngIf="items().length === 0" style="opacity:.75;">No hay solicitudes por ahora.</div>

    <div *ngFor="let r of items()" style="border:1px solid #ddd; border-radius:8px; padding:12px; margin-top:12px;">
      <div style="display:flex; justify-content:space-between; gap:12px; flex-wrap:wrap;">
        <div>
          <div><strong>Producto:</strong> {{ r.product?.name }}</div>
          <div><strong>Rango:</strong> {{ r.startDate }} → {{ r.endDate }}</div>
          <div><strong>Cliente:</strong> {{ r.renter?.email }}</div>
          <div><strong>Estado:</strong> {{ r.status }}</div>
          <div><strong>Total:</strong> {{ r.totalPrice | currency:'MXN':'symbol-narrow':'1.0-0' }}</div>
          <a [routerLink]="['/chat', r.id]" style="display:inline-block; margin-top:6px; text-decoration:none;">💬 Chat</a>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button (click)="approve(r.id)" [disabled]="loadingId()===r.id"
                  style="padding:8px 12px; border:none; border-radius:6px; background:#2e7d32; color:#fff;">
            Aprobar
          </button>
          <button (click)="reject(r.id)" [disabled]="loadingId()===r.id"
                  style="padding:8px 12px; border:1px solid #b71c1c; border-radius:6px; color:#b71c1c; background:#fff;">
            Rechazar
          </button>
          <button (click)="markReturned(r.id)" [disabled]="loadingId()===r.id || !canReturn(r.status)"
                  style="padding:8px 12px; border:1px solid #1976d2; border-radius:6px; color:#1976d2; background:#fff;">
            Marcar devuelto
          </button>
        </div>
      </div>
    </div>
  </div>
  `
})
export class ReceivedRequestsPage {
  private api = inject(ApiService);
  private toast = inject(ToastrService);

  items = signal<any[]>([]);
  loadingId = signal<number | null>(null);

  constructor() { this.load(); }

  load() {
    this.api.getReceivedRequests().subscribe({
      next: (res: any) => this.items.set(res),
      error: (err) => this.toast.error(err?.error?.message || 'No se pudieron cargar'),
    });
  }

  approve(id: number) {
    this.loadingId.set(id);
    this.api.approveRental(id).subscribe({
      next: () => { this.toast.success('Aprobada'); this.loadingId.set(null); this.load(); },
      error: (e) => { this.toast.error(e?.error?.message || 'Error'); this.loadingId.set(null); }
    });
  }

  reject(id: number) {
    this.loadingId.set(id);
    this.api.rejectRental(id).subscribe({
      next: () => { this.toast.info('Rechazada'); this.loadingId.set(null); this.load(); },
      error: (e) => { this.toast.error(e?.error?.message || 'Error'); this.loadingId.set(null); }
    });
  }

  canReturn(status: string) {
    return status === 'APPROVED' || status === 'ACTIVE';
  }

  markReturned(id: number) {
    this.loadingId.set(id);
    this.api.markReturned(id).subscribe({
      next: () => { this.toast.success('Marcada como devuelta'); this.loadingId.set(null); this.load(); },
      error: (e) => { this.toast.error(e?.error?.message || 'Error'); this.loadingId.set(null); }
    });
  }
}
