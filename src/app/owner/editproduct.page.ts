import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../core/services/api.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  standalone: true,
  selector: 'app-edit-product',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
  <div style="max-width:900px;margin:20px auto;padding:16px;">
    <h2>{{ productId ? 'Editar' : 'Nuevo' }} producto</h2>

    <form [formGroup]="form" (ngSubmit)="save()" style="display:grid;gap:12px;margin-top:12px;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <label>Nombre
          <input formControlName="name" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:8px">
        </label>
        <label>Categoría (id)
          <input formControlName="categoryId" type="number" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:8px">
        </label>
      </div>
      <label>Descripción
        <textarea rows="3" formControlName="description" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:8px"></textarea>
      </label>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;">
        <label>Precio día <input type="number" formControlName="pricePerDay" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:8px"></label>
        <label>Precio semana <input type="number" formControlName="pricePerWeek" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:8px"></label>
        <label>Precio mes <input type="number" formControlName="pricePerMonth" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:8px"></label>
      </div>
      <label>Ubicación
        <input formControlName="location" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:8px">
      </label>

      <!-- Subida de imágenes -->
      <div style="border-top:1px solid #eee;padding-top:12px;">
        <h3 style="margin:6px 0;">Imágenes</h3>

        <input type="file" multiple accept="image/*" (change)="onFiles($event)">

        <div *ngIf="previews().length" style="margin-top:8px;">
          <div style="opacity:.7;margin-bottom:6px;">A subir (no guardadas aún):</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <div *ngFor="let p of previews()" style="position:relative;">
              <img [src]="p" style="width:120px;height:120px;object-fit:cover;border-radius:8px;border:1px solid #ddd;">
            </div>
          </div>
        </div>

        <div *ngIf="savedImages().length" style="margin-top:12px;">
          <div style="opacity:.7;margin-bottom:6px;">Guardadas:</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <div *ngFor="let img of savedImages()" style="position:relative;">
              <img [src]="img.url" style="width:120px;height:120px;object-fit:cover;border-radius:8px;border:1px solid #ddd;">
              <button type="button" (click)="deleteImg(img)"
                style="position:absolute;top:4px;right:4px;border:none;background:#fff;border-radius:50%;padding:4px 6px;box-shadow:0 1px 2px rgba(0,0,0,.2);">
                ✕
              </button>
            </div>
          </div>
        </div>
      </div>

      <div style="margin-top:8px;">
        <button type="submit" [disabled]="form.invalid || saving"
                style="padding:10px 16px;border:none;border-radius:8px;background:#1976d2;color:#fff;">
          {{ saving ? 'Guardando...' : 'Guardar' }}
        </button>
      </div>
    </form>
  </div>
  `
})
export class EditProductPage {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private toast = inject(ToastrService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  productId = Number(this.route.snapshot.paramMap.get('id')) || 0;
  saving = false;

  form = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    categoryId: [null],
    pricePerDay: [0],
    pricePerWeek: [0],
    pricePerMonth: [0],
    location: [''],
  });

  // selección local
  selectedFiles: File[] = [];
  previews = signal<string[]>([]);
  // imágenes ya guardadas en el server
  savedImages = signal<any[]>([]);

  constructor() {
    if (this.productId) {
      this.api.getProduct(this.productId).subscribe((p: any) => {
        this.form.patchValue({
          name: p.name, description: p.description, categoryId: p.category?.id ?? null,
          pricePerDay: p.pricePerDay, pricePerWeek: p.pricePerWeek, pricePerMonth: p.pricePerMonth,
          location: p.location,
        });
        this.savedImages.set(p.images || []);
      });
    }
  }

  onFiles(ev: any) {
    const files: FileList = ev.target.files;
    this.selectedFiles = Array.from(files || []);
    // previews
    this.previews.set(this.selectedFiles.map(f => URL.createObjectURL(f)));
  }

  private uploadIfAny(id: number) {
    if (!this.selectedFiles.length) return Promise.resolve(true);
    return new Promise<boolean>((resolve) => {
      this.api.uploadProductImages(id, this.selectedFiles).subscribe({
        next: (p: any) => {
          this.toast.success('Imágenes subidas');
          this.savedImages.set(p.images || p?.data?.images || []); // por si la respuesta trae el producto completo
          this.selectedFiles = [];
          this.previews.set([]);
          resolve(true);
        },
        error: (e) => { this.toast.error(e?.error?.message || 'Error al subir imágenes'); resolve(false); }
      });
    });
  }

  deleteImg(img: any) {
    if (!confirm('¿Eliminar imagen?')) return;
    this.api.deleteProductImage(img.id).subscribe({
      next: () => {
        this.savedImages.set(this.savedImages().filter(x => x.id !== img.id));
        this.toast.success('Imagen eliminada');
      },
      error: (e) => this.toast.error(e?.error?.message || 'No se pudo eliminar'),
    });
  }

  async save() {
    this.saving = true;
    const body = this.form.value as any;

    if (this.productId) {
      // actualizar
      this.api.updateProduct(this.productId, body).subscribe({
        next: async () => {
          const ok = await this.uploadIfAny(this.productId);
          this.saving = false;
          if (ok) this.toast.success('Producto actualizado');
        },
        error: (e) => { this.saving = false; this.toast.error(e?.error?.message || 'Error'); }
      });
    } else {
      // crear
      this.api.createProduct(body).subscribe({
        next: async (p: any) => {
          const id = p?.id || p?.data?.id;
          if (!id) { this.saving = false; this.toast.error('No se obtuvo ID del producto'); return; }
          const ok = await this.uploadIfAny(id);
          this.saving = false;
          this.toast.success('Producto creado');
          this.router.navigate(['/owner/products']);
        },
        error: (e) => { this.saving = false; this.toast.error(e?.error?.message || 'Error'); }
      });
    }
  }
}
