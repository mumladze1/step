import { Injectable, signal } from '@angular/core';

export interface Toast { id: number; msg: string; }

@Injectable({ providedIn: 'root' })
export class UiService {
  readonly cartOpen = signal(false);
  readonly toasts = signal<Toast[]>([]);
  private n = 0;

  toast(msg: string): void {
    const id = ++this.n;
    this.toasts.update((t) => [...t.slice(-2), { id, msg }]);
    setTimeout(() => this.toasts.update((t) => t.filter((x) => x.id !== id)), 3200);
  }
}
