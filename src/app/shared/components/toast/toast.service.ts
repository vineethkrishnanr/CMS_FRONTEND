import { Service, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error';
}

@Service()
export class ToastService {
  private nextId = 0;
  private list = signal<ToastMessage[]>([]);
  readonly messages = this.list.asReadonly();

  success(text: string): void {
    this.add(text, 'success');
  }

  error(text: string): void {
    this.add(text, 'error');
  }

  dismiss(id: number): void {
    this.list.update((items) => items.filter((item) => item.id !== id));
  }

  private add(text: string, type: ToastMessage['type']): void {
    const id = this.nextId++;
    this.list.update((items) => [...items, { id, text, type }]);
    setTimeout(() => this.dismiss(id), 4000);
  }
}