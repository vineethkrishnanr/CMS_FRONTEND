import { Component, input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  imports: [],
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.scss',
})
export class StatusBadge {
  label = input('');
  tone = input<'success' | 'danger' | 'warning' | 'info' | 'neutral'>('neutral');
}