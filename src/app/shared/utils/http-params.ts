import { HttpParams } from '@angular/common/http';

/** { search: 'anu', role: '' } -> ?search=anu  (empty values are left out) */
export function toParams(filters: object): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) {
      params = params.set(key, value);
    }
  }
  return params;
}