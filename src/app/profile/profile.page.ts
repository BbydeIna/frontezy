import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../core/services/api.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  standalone: true,
  selector: 'app-profile',
  imports: [CommonModule, ReactiveFormsModule],
  template: `
  <div style="max-width:680px;margin:24px auto;padding:16px;">
    <h2>Mi perfil</h2>
    <form [formGroup]="form" (ngSubmit)="save()" style="display:grid;gap:12px;margin-top:12px;">
      <label>Nombre
        <input formControlName="name" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:8px">
      </label>
      <label>Teléfono
        <input formControlName="phone" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:8px">
      </label>
      <label>Dirección de envío
        <input formControlName="address" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:8px">
      </label>
      <label>Dirección de recogida/entrega
        <input formControlName="pickupAddress" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:8px">
      </label>
      <button type="submit" [disabled]="form.invalid || loading"
              style="padding:10px 16px;border:none;border-radius:8px;background:#1976d2;color:#fff;">
        Guardar
      </button>
    </form>
  </div>
  `
})
export class ProfilePage {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private toast = inject(ToastrService);

  loading = false;
  form = this.fb.group({
    name: [''],
    phone: [''],
    address: [''],
    pickupAddress: [''],
  });

  constructor() {
    this.api.getMyUser().subscribe((res: any) => {
      const p = res?.profile || {};
      this.form.patchValue({
        name: p.name || '',
        phone: p.phone || '',
        address: p.address || '',
        pickupAddress: p.pickupAddress || '',
      });
    });
  }

  save() {
    if (this.form.invalid) return;
    this.loading = true;
    this.api.updateMyProfile(this.form.value).subscribe({
      next: () => { this.toast.success('Perfil actualizado'); this.loading = false; },
      error: (e) => { this.toast.error(e?.error?.message || 'Error'); this.loading = false; }
    });
  }
}
