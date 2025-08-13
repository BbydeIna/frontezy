import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../core/services/api.service';
import { ToastrService } from 'ngx-toastr';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatNativeDateModule } from '@angular/material/core';

@Component({
  standalone: true,
  selector: 'app-availability',
  imports: [CommonModule, RouterLink, ReactiveFormsModule,
    MatFormFieldModule, MatDatepickerModule, MatInputModule, MatButtonModule, MatNativeDateModule],
  template: `
  <div style="max-width: 720px; margin: 20px auto; padding: 16px;">
    <a routerLink="/owner/products">← Volver</a>
    <h1>Disponibilidad</h1>

    <p style="opacity:.75;">Agrega <strong>bloqueos</strong> (no disponible) para este producto.</p>

    <mat-form-field appearance="outline" style="width:100%;">
      <mat-label>Rango a bloquear</mat-label>
      <mat-date-range-input [rangePicker]="picker">
        <input matStartDate placeholder="Inicio" [formControl]="startCtrl">
        <input matEndDate placeholder="Fin" [formControl]="endCtrl">
      </mat-date-range-input>
      <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
      <mat-date-range-picker #picker></mat-date-range-picker>
    </mat-form-field>

    <div style="display:flex; gap:12px; margin-bottom:16px;">
      <button mat-raised-button color="primary" (click)="addBlock()" [disabled]="!startCtrl.value || !endCtrl.value">Agregar bloqueo</button>
      <button mat-stroked-button (click)="clear()">Limpiar</button>
    </div>

    <h3>Bloqueos existentes</h3>
    <ul>
      <li *ngFor="let r of blocks()">{{ r.startDate }} → {{ r.endDate }}</li>
    </ul>
  </div>
  `
})
export class AvailabilityPage {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastrService);

  productId = 0;
  blocks = signal<any[]>([]);
  startCtrl = new FormControl<Date | null>(null);
  endCtrl = new FormControl<Date | null>(null);

  constructor() {
    effect(() => {
      const id = Number(this.route.snapshot.paramMap.get('id'));
      if (!id) return;
      this.productId = id;
      this.load();
    });
  }

  load() {
    this.api.getAvailability(this.productId).subscribe((res: any) => {
      this.blocks.set((res ?? []).filter((x: any) => x.isAvailable === false));
    });
  }

  private toISO(d: Date) {
    const y = d.getFullYear();
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  addBlock() {
    const start = this.toISO(this.startCtrl.value!);
    const end = this.toISO(this.endCtrl.value!);
    this.api.createAvailability(this.productId, { startDate: start, endDate: end, isAvailable: false }).subscribe({
      next: () => { this.toast.success('Bloqueo agregado'); this.clear(); this.load(); },
      error: (err) => this.toast.error(err?.error?.message || 'No se pudo agregar el bloqueo'),
    });
  }

  clear() {
    this.startCtrl.setValue(null);
    this.endCtrl.setValue(null);
  }
}
