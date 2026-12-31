import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Profile } from '../models/user.model';
import { ErrorService } from './error.service';

const API_URL = `${environment.apiUrl}/auth`;
const TOKEN_KEY = 'myshop-token';

interface LoginResponse {
  token: string;
  user: Profile;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private errors = inject(ErrorService);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly profile = signal<Profile | null>(null);
  readonly isAdmin = computed(() => this.profile()?.access === 'admin');

  getToken(): string | null {
    return this.isBrowser ? localStorage.getItem(TOKEN_KEY) : null;
  }

  // When the app opens: if we still have a token, ask the API who we are
  async loadProfile(): Promise<void> {
    if (!this.getToken()) {
      return;
    }
    try {
      this.profile.set(await firstValueFrom(this.http.get<Profile>(`${API_URL}/me`)));
    } catch (error) {
      this.errors.show(error);
    }
  }

  async login(username: string, password: string): Promise<void> {
    this.startSession(await firstValueFrom(this.http.post<LoginResponse>(`${API_URL}/login`, { username, password })));
  }

  // New accounts are always customers. The API signs them in right away.
  async register(name: string, username: string, password: string): Promise<void> {
    this.startSession(
      await firstValueFrom(this.http.post<LoginResponse>(`${API_URL}/register`, { name, username, password }))
    );
  }

  // Forgot password: the API checks the username and name. Admins cannot use this.
  async resetPassword(username: string, name: string, password: string): Promise<void> {
    await firstValueFrom(this.http.post(`${API_URL}/reset-password`, { username, name, password }));
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(this.http.post(`${API_URL}/logout`, {}));
    } catch {
      // Sign out in the browser even if the API is not running
    }
    this.clearSession();
  }

  clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.profile.set(null);
  }

  private startSession({ token, user }: LoginResponse): void {
    localStorage.setItem(TOKEN_KEY, token);
    this.profile.set(user);
  }
}
