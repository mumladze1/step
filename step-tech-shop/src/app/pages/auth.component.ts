import { Component, Input, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { IconComponent } from '../ui/icon.component';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [RouterLink, IconComponent],
  template: `
    <div class="auth">
      <section class="auth-l">
        <div class="auth-l-in">
          <a routerLink="/" class="alogo" aria-label="STEP TECH home"><app-icon name="briefcase" [size]="48" [sw]="1.8" /></a>
          <h1>STEP TECH</h1>
          <p>Access exclusive deals and manage your orders with your account.</p>
          <div class="stats">
            <div><b>50K+</b><span>PRODUCTS</span></div><div><b>200+</b><span>BRANDS</span></div><div><b>24/7</b><span>SUPPORT</span></div>
          </div>
        </div>
      </section>
      <section class="auth-r">
        <form class="aform" (submit)="$event.preventDefault(); submit()" novalidate>
          <span class="aicon"><app-icon [name]="register ? 'user-plus' : 'log-in'" [size]="26" /></span>
          <h2>{{ register ? 'Create Account' : 'Welcome Back' }}</h2>
          <p class="sub">{{ register ? 'Join STEP TECH and start shopping' : 'Sign in to continue shopping' }} 🛒</p>

          @if (register) {
            <label class="afld"><app-icon name="user" [size]="18" />
              <input type="text" placeholder="Full name" autocomplete="name" aria-label="Full name" [value]="name()" (input)="name.set($any($event.target).value)"></label>
          }
          <label class="afld"><app-icon name="mail" [size]="18" />
            <input type="email" placeholder="Email address" autocomplete="email" aria-label="Email address" [value]="email()" (input)="email.set($any($event.target).value)"></label>
          <label class="afld"><app-icon name="lock" [size]="18" />
            <input type="password" placeholder="Password" [attr.autocomplete]="register ? 'new-password' : 'current-password'" aria-label="Password" [value]="password()" (input)="password.set($any($event.target).value)"></label>
          @if (register) {
            <label class="afld"><app-icon name="lock" [size]="18" />
              <input type="password" placeholder="Confirm password" autocomplete="new-password" aria-label="Confirm password" [value]="confirm()" (input)="confirm.set($any($event.target).value)"></label>
          } @else {
            <div class="arow">
              <label class="chk"><input type="checkbox" [checked]="remember()" (change)="remember.set($any($event.target).checked)"><span class="cb"></span> Remember me</label>
              <a href="#" class="glink" (click)="$event.preventDefault()">Forgot password?</a>
            </div>
          }
          @if (error()) { <p class="aerr" role="alert">{{ error() }}</p> }
          <button type="submit" class="abtn" [disabled]="busy()">{{ register ? 'Create Account' : 'Sign In' }}</button>
          <div class="or"><span>or</span></div>
          <p class="alt">
            @if (register) { Already have an account? <a routerLink="/login" class="glink">Sign in</a> }
            @else { Don't have an account? <a routerLink="/register" class="glink">Create one now</a> }
          </p>
        </form>
      </section>
    </div>`,
})
export class AuthComponent {
  @Input() mode: 'login' | 'register' = 'login';
  get register(): boolean { return this.mode === 'register'; }
  private auth = inject(AuthService);
  private router = inject(Router);
  name = signal(''); email = signal(''); password = signal(''); confirm = signal('');
  remember = signal(false); error = signal(''); busy = signal(false);

  async submit(): Promise<void> {
    const e = this.email().trim(), p = this.password();
    if (this.register && this.name().trim().length < 2) return this.error.set('Please enter your name.');
    if (!/^\S+@\S+\.\S+$/.test(e)) return this.error.set('Please enter a valid email address.');
    if (p.length < 6) return this.error.set('Password must be at least 6 characters.');
    if (this.register && p !== this.confirm()) return this.error.set('Passwords do not match.');
    this.error.set(''); this.busy.set(true);
    const err = this.register ? await this.auth.register(this.name(), e, p) : await this.auth.login(e, p, this.remember());
    this.busy.set(false);
    if (err) this.error.set(err); else void this.router.navigateByUrl('/');
  }
}
