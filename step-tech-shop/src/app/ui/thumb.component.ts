import { Component, Input, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { inject } from '@angular/core';
import { categoryIcon } from '../core/models';
import { ART, ART_BG, ART_DEFS } from './art';

@Component({
  selector: 'app-thumb',
  standalone: true,
  template: `
    @if (src && !failed()) {
      <img [src]="src" [alt]="alt" loading="lazy" (error)="failed.set(true)">
    } @else {
      <div class="ph" [style.background]="bg" role="img" [attr.aria-label]="alt">
        <svg viewBox="0 0 200 200" aria-hidden="true" [innerHTML]="art"></svg>
      </div>
    }`,
})
export class ThumbComponent {
  @Input() set src(v: string | undefined) { this._src = v; this.failed.set(false); }
  get src(): string | undefined { return this._src; }
  private _src?: string;
  @Input() alt = '';
  @Input() set category(c: string) {
    const k = ART[categoryIcon(c ?? '')] ? categoryIcon(c ?? '') : 'box';
    const [a, b] = ART_BG[k];
    this.bg = `linear-gradient(145deg, ${a}, ${b})`;
    this.art = this.s.bypassSecurityTrustHtml(ART_DEFS + ART[k]);
  }
  bg = '';
  art!: SafeHtml;
  failed = signal(false);
  private s = inject(DomSanitizer);
}
