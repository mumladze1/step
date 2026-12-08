import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../ui/icon.component';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, IconComponent],
  template: `<div class="container cart-wrap"><div class="nores"><app-icon name="search" [size]="44" [sw]="1.4" /><h3>404 — Page not found</h3><p>The page you're looking for doesn't exist.</p><a routerLink="/" class="btn-g">Back to Home</a></div></div>`,
})
export class NotFoundComponent {}
