import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, debounceTime, finalize, of, Subject, switchMap, tap } from 'rxjs';
import { Loader } from '../../../../shared/components/loader/loader';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { errorMessage, fieldErrors } from '../../../../shared/utils/api-error';
import { ageFrom, formatTime, todayIso } from '../../../../shared/utils/dates';
import { controlError, notInPast } from '../../../../shared/utils/forms';
import { Availability, Doctor, Patient } from '../../models/receptionist.model';
import { AppointmentService } from '../../services/appointment.service';
import { PatientService } from '../../services/patient.service';

type Field = 'doctor' | 'date' | 'appointment_type';

@Component({
  selector: 'app-appointment-book',
  imports: [ReactiveFormsModule, RouterLink, PageHeader, Loader],
  templateUrl: './appointment-book.html',
  styleUrl: './appointment-book.scss',
})
export class AppointmentBook {
  private appointments = inject(AppointmentService);
  private patients = inject(PatientService);
  private router = inject(Router);
  private toast = inject(ToastService);
  private loadSlots$ = new Subject<void>();

  today = todayIso();
  types = ['OPD', 'Follow-up'];
  age = ageFrom;
  time = formatTime;

  // Step 1: the patient
  patient = signal<Patient | null>(null);
  patientMissing = signal(false);
  patientSearch = new FormControl('', { nonNullable: true });
  matches = signal<Patient[]>([]);
  searchDone = signal(false);

  // Step 2: doctor, date and time
  doctors = signal<Doctor[]>([]);
  availability = signal<Availability | null>(null);
  slotsLoading = signal(false);
  slotsError = signal('');
  saving = signal(false);

  form = inject(FormBuilder).nonNullable.group({
    doctor: ['', Validators.required],
    date: [todayIso(), [Validators.required, notInPast]],
    start_time: ['', Validators.required],
    appointment_type: ['OPD', Validators.required],
    reason: [''],
  });

  constructor() {
    this.appointments.getDoctors().subscribe({
      next: (doctors) => this.doctors.set(doctors),
      error: (err: HttpErrorResponse) => this.toast.error(errorMessage(err)),
    });

    // Opened from a patient's record: /reception/appointments/new?patient=12
    const id = Number(inject(ActivatedRoute).snapshot.queryParamMap.get('patient'));
    if (id) {
      this.patients.getPatient(id).subscribe({ next: (patient) => this.patient.set(patient) });
    }

    this.watchPatientSearch();
    this.watchAvailability();
  }

  private watchPatientSearch(): void {
    this.patientSearch.valueChanges
      .pipe(
        tap(() => this.searchDone.set(false)),
        debounceTime(300),
        switchMap((term) => {
          const text = term.trim();
          if (!text) return of(null);
          return this.patients.getPatients(text).pipe(catchError(() => of([] as Patient[])));
        }),
        takeUntilDestroyed(),
      )
      .subscribe((found) => {
        this.matches.set((found ?? []).slice(0, 6));
        this.searchDone.set(found !== null);
      });
  }

  private watchAvailability(): void {
    const { doctor, date } = this.form.controls;

    // A different doctor or day means the chosen time no longer applies
    doctor.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.changeDay());
    date.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.changeDay());

    this.loadSlots$
      .pipe(
        tap(() => {
          this.availability.set(null);
          this.slotsError.set('');
        }),
        switchMap(() => {
          const value = this.form.getRawValue();
          if (!value.doctor || !value.date || this.form.controls.date.invalid) {
            return of(null);
          }
          this.slotsLoading.set(true);
          return this.appointments.getAvailability(Number(value.doctor), value.date).pipe(
            catchError((err: HttpErrorResponse) => {
              this.slotsError.set(errorMessage(err));
              return of(null);
            }),
            finalize(() => this.slotsLoading.set(false)),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((availability) => this.availability.set(availability));
  }

  private changeDay(): void {
    this.form.controls.start_time.setValue('');
    this.loadSlots$.next();
  }

  choose(patient: Patient): void {
    this.patient.set(patient);
    this.patientMissing.set(false);
    this.matches.set([]);
    this.patientSearch.setValue('', { emitEvent: false });
    this.searchDone.set(false);
  }

  clearPatient(): void {
    this.patient.set(null);
  }

  pick(startTime: string): void {
    this.form.controls.start_time.setValue(startTime);
  }

  setManualTime(event: Event): void {
    this.form.controls.start_time.setValue((event.target as HTMLInputElement).value);
  }

  errorOf(name: Field): string {
    return controlError(this.form.controls[name]);
  }

  timeError(): string {
    const control = this.form.controls.start_time;
    if (!control.touched) return '';
    return control.hasError('required') ? 'Choose a time for the appointment.' : controlError(control);
  }

  submit(): void {
    this.form.markAllAsTouched();
    const patient = this.patient();
    this.patientMissing.set(!patient);
    if (this.form.invalid || !patient) return;

    const value = this.form.getRawValue();

    this.saving.set(true);
    this.appointments
      .createAppointment({
        patient: patient.patient_id,
        doctor: Number(value.doctor),
        date: value.date,
        start_time: value.start_time,
        appointment_type: value.appointment_type,
        reason: value.reason,
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.toast.success(`Appointment booked for ${patient.name}. The consultation fee is now due.`);
          this.router.navigate(['/reception/appointments']);
        },
        error: (err: HttpErrorResponse) => this.showServerErrors(err),
      });
  }

  // Django's messages go under the matching field; the slot list is refreshed
  // because a "slot already booked" error means someone else just took it
  private showServerErrors(err: HttpErrorResponse): void {
    let shown = false;

    for (const [name, message] of Object.entries(fieldErrors(err))) {
      const control = this.form.get(name);
      if (control) {
        control.setErrors({ server: message });
        control.markAsTouched();
        shown = true;
      }
    }
    if (!shown) {
      this.toast.error(errorMessage(err));
    }
    this.loadSlots$.next();
  }
}