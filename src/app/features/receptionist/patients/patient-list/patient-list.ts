import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, debounceTime, merge, of, startWith, Subject, switchMap, tap } from 'rxjs';
import { Loader } from '../../../../shared/components/loader/loader';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { ageFrom } from '../../../../shared/utils/dates';
import { Patient } from '../../models/receptionist.model';
import { PatientService } from '../../services/patient.service';

const PAGE_SIZE = 50;

@Component({
  selector: 'app-patient-list',
  imports: [DatePipe, ReactiveFormsModule, RouterLink, PageHeader, Loader],
  templateUrl: './patient-list.html',
  styleUrl: './patient-list.scss',
})
export class PatientList {
  private patients = inject(PatientService);
  private retry$ = new Subject<void>();

  search = new FormControl('', { nonNullable: true });
  age = ageFrom;

  list = signal<Patient[]>([]);
  loading = signal(true);
  error = signal('');

  visibleCount = signal(PAGE_SIZE);
  visible = computed(() => this.list().slice(0, this.visibleCount()));

  constructor() {
    merge(this.search.valueChanges, this.retry$)
      .pipe(
        startWith(null),
        debounceTime(300),
        tap(() => {
          this.loading.set(true);
          this.error.set('');
        }),
        switchMap(() =>
          this.patients.getPatients(this.search.value.trim()).pipe(
            catchError(() => {
              this.error.set('Could not load patients. Check your connection and try again.');
              return of([] as Patient[]);
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((list) => {
        // Django sends the newest first; show patient #1 at the top instead
        this.list.set([...list].sort((a, b) => a.patient_id - b.patient_id));
        this.visibleCount.set(PAGE_SIZE);
        this.loading.set(false);
      });
  }

  retry(): void {
    this.retry$.next();
  }

  showMore(): void {
    this.visibleCount.update((count) => count + PAGE_SIZE);
  }
}