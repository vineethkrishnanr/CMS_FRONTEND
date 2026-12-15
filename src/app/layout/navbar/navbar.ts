import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ROLE_LABELS, User } from '../../core/auth/auth.model';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  user = input<User | null>(null);
  signOut = output<void>();

  name = computed(() => {
    const u = this.user();
    if (!u) return '';
    return `${u.first_name} ${u.last_name}`.trim() || u.username;
  });

  initials = computed(() => {
    const u = this.user();
    if (!u) return '';
    return ((u.first_name?.[0] ?? u.username[0]) + (u.last_name?.[0] ?? '')).toUpperCase();
  });

  roleLabel = computed(() => {
    const u = this.user();
    return u ? ROLE_LABELS[u.role] : '';
  });
}