import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Role, ROLE_LABELS } from '../../core/auth/auth.model';
import { AuthService } from '../../core/auth/auth.service';
import { MENU } from '../../layout/sidebar/menu';

// Which station of the patient journey each role works at
const STATION: Record<Role, number> = {
  RECEPTIONIST: 0,
  DOCTOR: 1,
  LAB_TECHNICIAN: 2,
  PHARMACIST: 3,
  ADMINISTRATOR: -1,
};

@Component({
  selector: 'app-home',
  imports: [DatePipe, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  user = inject(AuthService).currentUser;
  today = new Date();
  stations = ['Reception', 'Doctor', 'Laboratory', 'Pharmacy'];

  greeting = computed(() => {
    const hour = this.today.getHours();
    return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  });

  name = computed(() => this.user()?.first_name || this.user()?.username);
  roleLabel = computed(() => (this.user() ? ROLE_LABELS[this.user()!.role] : ''));
  activeStation = computed(() => (this.user() ? STATION[this.user()!.role] : -1));
  shortcuts = computed(() => (this.user() ? MENU[this.user()!.role] : []));
}