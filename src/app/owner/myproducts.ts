import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/services/api.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  standalone: true,
  selector: 'app-my-products',
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <div class="container">

        <div class="header-row">
          <div>
            <h1>Mis productos</h1>
            <p class="muted">Administra tus publicaciones y disponibilidad.</p>
          </div>
          <a [routerLink]="['/owner/products/new']" class="cta">+ Nuevo</a>
        </div>

        <div *ngIf="items().length === 0" class="empty card">
          <div>
            <h3 style="margin:0 0 6px 0;">Aún no tienes productos</h3>
            <p class="muted" style="margin:0 0 12px 0;">Publica tu primer producto y empieza a rentar.</p>
            <a [routerLink]="['/owner/products/new']" class="btn">Publicar ahora</a>
          </div>
        </div>

        <div class="grid" *ngIf="items().length">
          <div *ngFor="let p of items(); trackBy: trackById" class="card product">
            <div class="thumb-wrap" [routerLink]="['/products', p.id]">
              <img
                class="thumb"
                [src]="p.images?.length ? file(p.images[0].url) : 'https://via.placeholder.com/640x480?text=Producto'"
                [alt]="p.name"
                loading="lazy"
              />
            </div>

            <div class="prod-body">
              <div class="title-row">
                <h3 [routerLink]="['/products', p.id]" class="title">{{ p.name }}</h3>
                <span class="price">MXN {{ p.pricePerDay | number:'1.0-0' }} <span class="per">/ día</span></span>
              </div>

              <p class="desc">{{ p.description }}</p>

              <div class="meta">
                <span *ngIf="p.location" class="pill">{{ p.location }}</span>
                <span *ngIf="p.category?.name" class="pill soft">{{ p.category.name }}</span>
              </div>

              <div class="actions">
                <a [routerLink]="['/owner/products', p.id, 'edit']" class="btn ghost">✏️ Editar</a>
                <a [routerLink]="['/owner/products', p.id, 'availability']" class="btn ghost">📅 Disponibilidad</a>
                <button (click)="remove(p.id)" class="btn danger">Eliminar</button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    :host{ --muted:#6b7280; --ink:#111827; --brand:#1e88e5; --soft:#f3f4f6; --ring:rgba(30,136,229,.25); --danger:#b91c1c; }
    .page{ padding:14px 0 28px; background: linear-gradient(180deg,#fff,#fafafa); }
    .container{ max-width:1100px; margin:0 auto; padding: 0 16px; }

    .header-row{ display:flex; align-items:flex-end; gap:16px; margin: 8px 0 16px; }
    .header-row h1{ margin:0; font-size:28px; }
    .muted{ color:var(--muted); }
    .cta{
      margin-left:auto; text-decoration:none; background: var(--brand); color:#fff;
      padding:10px 14px; border-radius:12px; font-weight:600;
      box-shadow: 0 6px 18px rgba(30,136,229,.20);
      transition: transform .08s ease, box-shadow .2s ease;
    }
    .cta:hover{ transform: translateY(-1px); box-shadow: 0 10px 24px rgba(30,136,229,.25); }

    .card{
      background:#fff; border:1px solid #eee; border-radius:14px;
      box-shadow: 0 6px 24px rgba(0,0,0,.04);
    }
    .empty{ padding:22px; display:flex; align-items:center; justify-content:center; text-align:center; }

    .grid{
      display:grid; gap:14px;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    }

    .product{ overflow:hidden; border:1px solid #eee; transition: transform .08s ease, box-shadow .2s ease, border-color .2s ease; }
    .product:hover{
      transform: translateY(-2px);
      box-shadow: 0 14px 40px rgba(0,0,0,.08);
      border-color: rgba(30,136,229,.35);
    }

    .thumb-wrap{ position:relative; width:100%; height:180px; overflow:hidden; cursor:pointer; border-bottom:1px solid #f0f0f0; display:block; }
    .thumb{ width:100%; height:100%; object-fit:cover; display:block; }

    .prod-body{ padding:12px; display:flex; flex-direction:column; gap:10px; }
    .title-row{ display:flex; align-items:flex-start; justify-content:space-between; gap:12px; }
    .title{ margin:0; font-size:18px; color:var(--ink); text-decoration:none; cursor:pointer; }
    .title:hover{ text-decoration:underline; }

    .price{ font-weight:800; white-space:nowrap; }
    .per{ color:var(--muted); font-weight:500; }

    .desc{
      margin:0; color:var(--muted); line-height:1.35; min-height:38px;
      display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient: vertical; overflow:hidden;
    }

    .meta{ display:flex; gap:8px; flex-wrap:wrap; }
    .pill{
      display:inline-block; padding:6px 10px; border-radius:999px; font-size:12px; color:#1f2937;
      background:#eef2ff; border:1px solid #e5e7eb; font-weight:600;
    }
    .pill.soft{ background:#f8fafc; color:#334155; }

    .actions{ display:flex; gap:8px; flex-wrap:wrap; margin-top:6px; }
    .btn{
      border:none; border-radius:10px; padding:8px 12px; font-weight:600; cursor:pointer; text-decoration:none; display:inline-block;
      background:#f1f5f9; color:#0f172a;
    }
    .btn:hover{ filter: brightness(0.98); }
    .btn.ghost{ background:#fff; border:1px solid #e5e7eb; }
    .btn.danger{ background:#fff; color:var(--danger); border:1px solid var(--danger); }
    .btn.danger:hover{ background:#fee2e2; }

    @media (max-width:640px){ .thumb-wrap{ height:160px; } }
  `]
})
export class MyProductsPage {
  private api = inject(ApiService);
  private toast = inject(ToastrService);

  items = signal<any[]>([]);
  file = (u: string) => this.api.fileUrl(u);

  constructor() { this.load(); }

  load() {
    this.api.getMyProducts().subscribe({
      next: (res: any) => this.items.set(res),
      error: () => this.toast.error('No se pudieron cargar tus productos'),
    });
  }

  remove(id: number) {
    if (!confirm('¿Eliminar este producto?')) return;
    this.api.deleteProduct(id).subscribe({
      next: () => {
        this.toast.success('Producto eliminado');
        // actualiza sin recargar toda la lista
        this.items.set(this.items().filter(p => p.id !== id));
      },
      error: (err) => this.toast.error(err?.error?.message || 'No se pudo eliminar'),
    });
  }

  trackById = (_: number, item: any) => item.id;
}
