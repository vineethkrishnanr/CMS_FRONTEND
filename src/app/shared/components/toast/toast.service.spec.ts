import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    service = TestBed.inject(ToastService);
  });

  it('adds a message', () => {
    service.success('Saved');

    expect(service.messages().length).toBe(1);
    expect(service.messages()[0]).toMatchObject({ text: 'Saved', type: 'success' });
  });

  it('removes a dismissed message', () => {
    service.error('Failed');
    service.dismiss(service.messages()[0].id);

    expect(service.messages().length).toBe(0);
  });
});