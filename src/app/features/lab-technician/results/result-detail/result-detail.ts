import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LabResult } from '../../models/lab.model';
import { LabService } from '../../services/lab.service';
import { HttpErrorResponse } from '@angular/common/http';
import { errorMessage } from '../../../../shared/utils/api-error';
import { finalize } from 'rxjs';

@Component({
  imports: [],
  selector: 'app-result-detail',
  styleUrl: './result-detail.scss',
  templateUrl: './result-detail.html',
})
export class ResultDetail {
  private route = inject(ActivatedRoute);
  private service = inject(LabService);
  result = signal<LabResult | null>(null);
  error = signal('');
  loading = signal(true);
  id = Number(this.route.snapshot.paramMap.get('id'));
  constructor() { this.load(); }
  load(): void {
    if (!this.id) { this.loading.set(false); this.error.set('Invalid result ID.'); return; }
    this.loading.set(true); this.error.set(''); this.result.set(null);
    this.service.getResult(this.id).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: (result) => this.result.set(result),
      error: (err: HttpErrorResponse) => this.error.set(errorMessage(err)),
    });
  }
}
