import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/services/api.service';
import { SocketService } from '../core/services/socket.service';

type Msg = { id: any; content: string; createdAt: string | Date; sender?: { id?: number; email?: string } };

@Component({
  standalone: true,
  selector: 'app-chat',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
  <div style="max-width: 800px; margin: 20px auto; padding: 16px;">
    <a routerLink="/">← Volver</a>
    <h2 style="margin:8px 0;">Chat de renta #{{ rentalId }}</h2>

    <div style="border:1px solid #ddd; border-radius:8px; height: 420px; overflow:auto; padding:10px; background:#fafafa;">
      <ng-container *ngFor="let m of messages; trackBy: trackById">
        <div [ngStyle]="rowStyle(isMine(m))">
          <div>
            <div [style.text-align]="isMine(m) ? 'right' : 'left'"
                 style="font-size:12px; opacity:.7; margin:0 6px 4px;">
              {{ labelFor(m) }} · {{ m.createdAt | date:'short' }}
            </div>
            <div [ngStyle]="bubbleStyle(isMine(m))">
              {{ m.content }}
            </div>
          </div>
        </div>
      </ng-container>
    </div>

    <form (ngSubmit)="send()" style="display:flex; gap:8px; margin-top:12px;">
      <input [(ngModel)]="text" name="text" placeholder="Escribe un mensaje"
             style="flex:1; padding:10px; border-radius:18px; border:1px solid #ddd;">
      <button type="submit"
              style="padding:10px 16px; border:none; border-radius:18px; background:#1976d2; color:white;">
        Enviar
      </button>
    </form>
  </div>
  `
})
export class ChatPage implements OnDestroy {
  rentalId = 0;
  messages: Msg[] = [];
  text = '';

  // Usuario actual (del JWT)
  currentUser?: { id?: number; email?: string; role?: string };

  private isBrowser = typeof window !== 'undefined';

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private socket: SocketService
  ) {
    this.rentalId = Number(this.route.snapshot.paramMap.get('rentalId'));
    if (!this.rentalId || !this.isBrowser) return;

    // Lee user del token
    this.currentUser = this.readUserFromToken();

    // Conectar + unirse
    this.socket.ensureConnected();
    this.socket.joinRental(this.rentalId);

    // Historial
    this.api.getChatMessages(this.rentalId).subscribe((list: any) => {
      this.messages = (list || []) as Msg[];
      setTimeout(() => this.scrollBottom(), 0);
    });

    // Eventos en vivo (con gateway ya sin eco al emisor)
    this.socket.on('message:new', (msg: Msg) => {
      this.messages = [...this.messages, msg];
      setTimeout(() => this.scrollBottom(), 0);
    });

    // (opcional) logs
    this.socket.on('joined', p => console.log('joined room', p));
    this.socket.on('error', e => console.error('ws error', e));
  }

  ngOnDestroy() {
    this.socket.off('message:new');
    this.socket.off('joined');
    this.socket.off('error');
  }

  // ---------- UI helpers ----------
  isMine(m: Msg) {
    return !!this.currentUser?.id && !!m?.sender?.id && m.sender.id === this.currentUser!.id;
  }

  roleLabel(role?: string) {
    const r = (role || '').toLowerCase();
    return r === 'owner' || r === 'propietario' ? 'Propietario' : 'Arrendatario';
  }

  // Muestra "Propietario (tú)" o "Arrendatario · email"
  labelFor(m: Msg) {
    const mine = this.isMine(m);
    if (mine) {
      return `${this.roleLabel(this.currentUser?.role)} (tú)`;
    } else {
      // si tu rol es owner, el otro es arrendatario; si no, al revés
      const otherRole = (this.currentUser?.role || '').toLowerCase() === 'owner' ? 'Arrendatario' : 'Propietario';
      return `${otherRole}${m?.sender?.email ? ' · ' + m.sender.email : ''}`;
    }
  }

  rowStyle(mine: boolean) {
    return {
      display: 'flex',
      'justify-content': mine ? 'flex-end' : 'flex-start',
      'margin-bottom.px': 10,
    } as any;
  }

  bubbleStyle(mine: boolean) {
    return {
      'background': mine ? '#dcf8c6' : '#ffffff',
      'border': '1px solid #eee',
      'border-radius': '16px',
      'padding': '8px 12px',
      'max-width': '70%',
      'box-shadow': '0 1px 1px rgba(0,0,0,.06)',
      'white-space': 'pre-wrap',
    } as any;
  }

  trackById(_: number, m: Msg) { return m.id; }

  // ---------- Envío ----------
  send() {
    const content = (this.text || '').trim();
    if (!content) return;

    // Optimista (tu gateway ya no manda eco al emisor)
    const now = new Date();
    const optimistic: Msg = {
      id: 'tmp-' + now.getTime(),
      sender: { id: this.currentUser?.id, email: 'tú' },
      content,
      createdAt: now,
    };
    this.messages = [...this.messages, optimistic];
    setTimeout(() => this.scrollBottom(), 0);

    this.socket.sendMessage(this.rentalId, content);
    this.text = '';
  }

  // ---------- Utils ----------
  private readUserFromToken() {
    try {
      const t = localStorage.getItem('access_token');
      if (!t) return undefined;
      const payload = JSON.parse(atob(t.split('.')[1]));
      return { id: payload?.sub, email: payload?.email, role: payload?.role };
    } catch { return undefined; }
  }

  private scrollBottom() {
    const containers = document.querySelectorAll('div[style*="overflow:auto"]');
    const el = containers[containers.length - 1] as HTMLElement;
    if (el) el.scrollTop = el.scrollHeight;
  }
}
