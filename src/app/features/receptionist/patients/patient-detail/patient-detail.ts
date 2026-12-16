import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Loader } from '../../../../shared/components/loader/loader';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { errorMessage } from '../../../../shared/utils/api-error';
import { ageFrom } from '../../../../shared/utils/dates';
import { Patient } from '../../models/receptionist.model';
import { PatientService } from '../../services/patient.service';

@Component({
  selector: 'app-patient-detail',
  imports: [DatePipe, RouterLink, PageHeader, Loader],
  templateUrl: './patient-detail.html',
  styleUrl: './patient-detail.scss',
})
export class PatientDetail {
  private patients = inject(PatientService);
  private id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  patient = signal<Patient | null>(null);
  loading = signal(true);
  error = signal('');

  age = computed(() => {
    const patient = this.patient();
    return patient ? ageFrom(patient.dob) : 0;
  });

  initials = computed(() => {
    const words = (this.patient()?.name ?? '').split(' ').filter(Boolean);
    return words.slice(0, 2).map((word) => word[0]).join('').toUpperCase();
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');

    this.patients
      .getPatient(this.id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (patient) => this.patient.set(patient),
        error: (err: HttpErrorResponse) => this.error.set(errorMessage(err)),
      });
  }
}