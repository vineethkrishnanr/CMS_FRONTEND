import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ROLE_LABELS } from '../../../core/auth/auth.model';
import { Loader } from '../../../shared/components/loader/loader';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { errorMessage } from '../../../shared/utils/api-error';
import { MyProfile } from '../models/account.model';
import { AccountService } from '../services/account.service';

@Component({
  selector: 'app-profile',
  imports: [DatePipe, RouterLink, PageHeader, Loader],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile {
  private account = inject(AccountService);

  me = signal<MyProfile | null>(null);
  loading = signal(true);
  error = signal('');

  fullName = computed(() => {
    const me = this.me();
    return me ? `${me.first_name} ${me.last_name}`.trim() || me.username : '';
  });

  initials = computed(() => {
    const me = this.me();
    if (!me) return '';
    return ((me.first_name?.[0] ?? me.username[0]) + (me.last_name?.[0] ?? '')).toUpperCase();
  });

  roleLabel = computed(() => {
    const me = this.me();
    return me ? ROLE_LABELS[me.role] : '';
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');

    this.account
      .getProfile()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (me) => this.me.set(me),
        error: (err: HttpErrorResponse) => this.error.set(errorMessage(err)),
      });
  }
}