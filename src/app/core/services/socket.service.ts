import { Injectable, OnDestroy } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { ToastrService } from 'ngx-toastr';

@Injectable({ providedIn: 'root' })
export class SocketService implements OnDestroy {
  private socket?: Socket;
  private listenersAttached = false;
  private isBrowser = typeof window !== 'undefined';

  constructor(private toast: ToastrService) {}

  /** Conecta usando el token actual (SSR-safe). Fuerza "polling" para evitar fallas WS en dev. */
  ensureConnected() {
    if (!this.isBrowser) return;

    const token = window.localStorage.getItem('access_token') || '';
    const protocol = window.location.protocol;              // "http:" en dev
    const host = window.location.hostname || 'localhost';   // "localhost"
    const base = `${protocol}//${host}:3000`;

    // Si no hay socket o está desconectado, crear uno nuevo
    if (!this.socket || !this.socket.connected) {
      this.socket = io(`${base}/ws`, {
        path: '/socket.io',
        // 👇 Forzamos "polling" (HTTP long-polling) para aislar problemas de WS
        transports: ['polling'],
        auth: { token },
        withCredentials: false,
        timeout: 10000,
        reconnection: true,
        reconnectionAttempts: 8,
        reconnectionDelay: 1000,
      });

      this.attachCoreListeners();
    }
  }

  private attachCoreListeners() {
    if (!this.socket || this.listenersAttached) return;
    this.listenersAttached = true;

    this.socket.on('connect', () => {
      // Transporte actual (debería decir "polling" con esta config)
      const transport = (this.socket as any)?.io?.engine?.transport?.name;
      console.log('[WS] connected. transport =', transport);
    });

    this.socket.on('disconnect', (reason) => {
      console.warn('[WS] disconnect:', reason);
    });

    this.socket.on('connect_error', (err: any) => {
      console.error('[WS] connect_error:', {
        message: err?.message,
        description: err?.description,
        context: err,
      });
      this.toast.error('No se pudo conectar al chat');
    });

    this.socket.on('auth', (a: any) => {
      if (!a?.ok) {
        console.error('[WS] auth failed:', a?.error);
        this.toast.error('Autenticación WS fallida');
      } else {
        console.log('[WS] auth ok user:', a.user);
      }
    });

    this.socket.on('notify', (n: any) => this.toast.info(n?.text || 'Nueva notificación'));
    this.socket.on('rental:update', (n: any) => this.toast.success(`Renta ${n?.rentalId} → ${n?.status}`));
  }

  joinRental(rentalId: number) {
    this.ensureConnected();
    this.socket?.emit('join', { rentalId });
  }

  on(event: string, cb: (data: any) => void) {
    this.socket?.on(event, cb);
  }

  off(event: string, cb?: (...args: any[]) => void) {
    this.socket?.off(event, cb as any);
  }

  sendMessage(rentalId: number, content: string) {
    this.ensureConnected();
    this.socket?.emit('message:send', { rentalId, content });
  }

  ngOnDestroy() {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.close();
    }
  }
}
