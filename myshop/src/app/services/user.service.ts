import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Access, Role, User } from '../models/user.model';
import { AuthService } from './auth.service';

const USERS_URL = `${environment.apiUrl}/users`;
const ROLES_URL = `${environment.apiUrl}/roles`;

// Users and roles. The API only allows admins to use these.
@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  readonly users = signal<User[]>([]);
  readonly roles = signal<Role[]>([]);

  async load(): Promise<void> {
    const [users, roles] = await Promise.all([
      firstValueFrom(this.http.get<User[]>(USERS_URL)),
      firstValueFrom(this.http.get<Role[]>(ROLES_URL))
    ]);
    this.users.set(users);
    this.roles.set(roles);
  }

  // You cannot delete the main admin or your own account (the API checks this too)
  isLocked(username: string): boolean {
    return username === 'admin' || username === this.auth.profile()?.username;
  }

  async addUser(user: User & { password: string }): Promise<void> {
    await firstValueFrom(this.http.post(USERS_URL, user));
    await this.load();
  }

  // Change name, role or password. An empty password keeps the old one.
  async updateUser(username: string, name: string, role: string, password = ''): Promise<void> {
    await firstValueFrom(this.http.put(`${USERS_URL}/${encodeURIComponent(username)}`, { name, role, password }));
    if (username === this.auth.profile()?.username) {
      await this.auth.loadProfile();
    }
    await this.load();
  }

  async deleteUser(username: string): Promise<void> {
    await firstValueFrom(this.http.delete(`${USERS_URL}/${encodeURIComponent(username)}`));
    await this.load();
  }

  async addRole(name: string, access: Access): Promise<void> {
    await firstValueFrom(this.http.post(ROLES_URL, { name, access }));
    await this.load();
  }
}
