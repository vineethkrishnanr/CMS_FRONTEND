import { Component, computed, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Role } from '../../core/auth/auth.model';
import { ICONS, MENU } from './menu';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  role = input<Role | null>(null);
  homeIcon = ICONS.home;

  items = computed(() => {
    const role = this.role();
    return role ? MENU[role] : [];
  });
}