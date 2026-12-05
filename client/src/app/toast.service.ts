import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<ToastMessage[]>([]);
  private nextId = 0;

  success(message: unknown): void {
    this.show(message, 'success');
  }

  error(message: unknown): void {
    this.show(message, 'error');
  }

  dismiss(id: number): void {
    this.toasts.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }

  private show(message: unknown, type: ToastMessage['type']): void {
    const id = this.nextId++;
    const text = message instanceof Error ? message.message : String(message);
    this.toasts.update((toasts) => [...toasts, { id, message: text, type }]);
    setTimeout(() => this.dismiss(id), 5000);
  }
}
