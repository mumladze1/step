import { Injectable, signal } from '@angular/core';

interface User { name: string; email: string; }
const USERS = 'step-tech-users', SESSION = 'step-tech-session';

/** Client-side demo auth (the provided API details do not include auth endpoints). */
@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<User | null>(this.restore());

  private async hash(s: string): Promise<string> {
    if (typeof crypto === 'undefined' || !crypto.subtle) { // plain-http LAN access: demo-only fallback hash
      let h = 5381; for (const c of s) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0;
      return 'f' + h.toString(16);
    }
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  private users(): Record<string, { name: string; hash: string }> {
    try { return JSON.parse(localStorage.getItem(USERS) ?? '{}'); } catch { return {}; }
  }
  private restore(): User | null {
    try { return JSON.parse(localStorage.getItem(SESSION) ?? sessionStorage.getItem(SESSION) ?? 'null'); } catch { return null; }
  }

  async register(name: string, email: string, password: string): Promise<string | null> {
    const key = email.trim().toLowerCase(), all = this.users();
    if (all[key]) return 'An account with this email already exists.';
    all[key] = { name: name.trim(), hash: await this.hash(password) };
    localStorage.setItem(USERS, JSON.stringify(all));
    this.start({ name: name.trim(), email: key }, true);
    return null;
  }
  async login(email: string, password: string, remember: boolean): Promise<string | null> {
    const key = email.trim().toLowerCase(), u = this.users()[key];
    if (!u || u.hash !== (await this.hash(password))) return 'Invalid email or password.';
    this.start({ name: u.name, email: key }, remember);
    return null;
  }
  logout(): void { localStorage.removeItem(SESSION); sessionStorage.removeItem(SESSION); this.user.set(null); }

  private start(u: User, persist: boolean): void {
    (persist ? localStorage : sessionStorage).setItem(SESSION, JSON.stringify(u));
    this.user.set(u);
  }
}
