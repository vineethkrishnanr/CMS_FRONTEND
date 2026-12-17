import { toParams } from './http-params';

describe('toParams', () => {
  it('keeps the filters that have a value', () => {
    const params = toParams({ search: 'anu', status: 'PAID' });

    expect(params.get('search')).toBe('anu');
    expect(params.get('status')).toBe('PAID');
  });

  it('leaves out empty and missing filters', () => {
    const params = toParams({ search: '', role: undefined, status: 'PAID' });

    expect(params.has('search')).toBe(false);
    expect(params.has('role')).toBe(false);
    expect(params.keys()).toEqual(['status']);
  });
});