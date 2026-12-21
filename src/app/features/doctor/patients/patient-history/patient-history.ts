import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Loader } from '../../../../shared/components/loader/loader';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { errorMessage } from '../../../../shared/utils/api-error';
import { ageFrom } from '../../../../shared/utils/dates';
import { PatientHistory as PatientHistoryData } from '../../models/doctor.model';
import { DoctorService } from '../../services/doctor.service';

@Component({
  selector: 'app-patient-history',
  imports: [RouterLink, DatePipe, PageHeader, StatusBadge, Loader],
  templateUrl: './patient-history.html',
  styleUrl: './patient-history.scss',
})
export class PatientHistory {
  private route = inject(ActivatedRoute);
  private service = inject(DoctorService);

  id = Number(this.route.snapshot.paramMap.get('id'));
  age = ageFrom;

  history = signal<PatientHistoryData | null>(null);
  loading = signal(true);
  error = signal('');

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.service.getPatientHistory(this.id).subscribe({
      next: (data) => {
        this.history.set(data);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(err.status === 404 ? 'Patient not found.' : errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  text(status: string): string {
    const s = status.replaceAll('_', ' ').toLowerCase();
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
}