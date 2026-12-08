import { Component, Input } from '@angular/core';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-stars',
  standalone: true,
  imports: [IconComponent],
  template: `@for (i of idx; track i) {
    <app-icon name="star" [size]="size" [fill]="i < filled ? 'currentColor' : 'none'" [class.on]="i < filled" />
  }`,
  host: { class: 'stars' },
})
export class StarsComponent {
  idx = [0, 1, 2, 3, 4];
  filled = 0;
  @Input() size = 14;
  @Input() set rating(v: number) { this.filled = Math.max(0, Math.min(5, Math.round(v || 0))); }
}
