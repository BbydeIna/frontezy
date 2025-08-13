import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../core/services/api.service';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
  
  <div style="max-width:420px;margin:40px auto;padding:16px;">
    <h2>Iniciar sesión</h2>
    <form [formGroup]="form" (ngSubmit)="submit()" style="display:grid;gap:12px;margin-top:12px;">
      <mat-form-field appearance="outline">
        <mat-label>Email</mat-label>
        <input matInput type="email" formControlName="email" required>
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Contraseña</mat-label>
        <input matInput type="password" formControlName="password" required>
      </mat-form-field>
      <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">Entrar</button>
    </form>
    <p style="opacity:.75;margin-top:12px;">
      Pruebas: cliente&#64;ezyrent.com / cliente123 · rentador&#64;ezyrent.com / rentador123
    </p>
  </div>
  `
})
export class LoginPage {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private toast = inject(ToastrService);
  private router = inject(Router);
  private route = inject(ActivatedRoute); // 👈 para leer ?redirect=

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  submit() {
    if (this.form.invalid) return;

    this.api.login(this.form.value as any).subscribe({
      next: (res: any) => {
        localStorage.setItem('access_token', res.access_token);
        this.toast.success('Bienvenido 👋');

        // Si el guard puso ?redirect=..., respétalo; si no, ve a /products
        const redirect = this.route.snapshot.queryParamMap.get('redirect') || '/products';
        this.router.navigateByUrl(redirect);
      },
      error: (err) => {
        const msg = err?.error?.message || 'Credenciales inválidas';
        this.toast.error(Array.isArray(msg) ? msg.join(', ') : msg);
      }
    });
  }
}
