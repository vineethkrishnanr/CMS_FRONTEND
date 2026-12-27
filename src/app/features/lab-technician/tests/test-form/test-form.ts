import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { errorMessage, fieldErrors } from '../../../../shared/utils/api-error';
import { HttpErrorResponse } from '@angular/common/http';
import { LabService } from '../../services/lab.service';

@Component({
  imports: [FormsModule],
  selector: 'app-test-form',
  styleUrl: './test-form.scss',
  templateUrl: './test-form.html',
})
export class TestForm {
  private route = inject(ActivatedRoute);
  private service = inject(LabService);
  private toast = inject(ToastService);
  private router = inject(Router);
  id = Number(this.route.snapshot.paramMap.get('id')) || null;
  test = signal({
    test_code: '',
    test_name: '',
    description: '',
    sample_type: '',
    unit: '',
    reference_range: '',
    critical_limits: '',
    price: '',
    is_active: true,
  });
  validationErrors = signal<Record<string, string>>({});
  submitting = signal(false);
  loading = signal(false);
  loadError = signal('');

  constructor() {
    if (this.id) this.loadTest();
  }

  loadTest(): void {
    if (!this.id) return;
    this.loading.set(true);
    this.loadError.set('');
    this.service.getTest(this.id).subscribe({
      next: (test) => {
        this.test.set({
          test_code: test.test_code,
          test_name: test.test_name,
          description: test.description,
          sample_type: test.sample_type,
          unit: test.unit,
          reference_range: test.reference_range,
          critical_limits: test.critical_limits,
          price: test.price,
          is_active: test.is_active,
        });
        this.loading.set(false);
      },
      error: (err) => {
        this.loadError.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  submit(): void {
    if (this.loading() || this.submitting() || (this.id !== null && !!this.loadError())) return;
    this.submitting.set(true);
    this.validationErrors.set({});
    const test = this.test();
    const request = this.id ? this.service.updateTest(this.id, { ...test }) : this.service.createTest({ ...test });
    request.subscribe({
      next: () => { this.submitting.set(false); this.toast.success(this.id ? 'Lab test updated' : 'Lab test created'); void this.router.navigate(['/lab/tests']); },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        this.validationErrors.set(fieldErrors(err));
        this.toast.error(errorMessage(err));
      },
    });
  }
  validationEntries(): [string, string][] { return Object.entries(this.validationErrors()); }
}
