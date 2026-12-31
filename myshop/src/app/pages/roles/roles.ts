import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Access, User } from '../../models/user.model';
import { ErrorService, getMessage } from '../../services/error.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-roles',
  imports: [FormsModule],
  templateUrl: './roles.html'
})
export class Roles {
  protected userService = inject(UserService);
  private errors = inject(ErrorService);

  search = signal('');
  roleFilter = signal('all');
  sort = signal('name-asc');

  adding = signal(false);
  roleError = signal('');
  newRoleName = '';
  newRoleAccess: Access = 'customer';

  async addRole(): Promise<void> {
    const name = this.newRoleName.trim();
    if (!name) {
      this.roleError.set('Enter a role name.');
      return;
    }
    try {
      await this.userService.addRole(name, this.newRoleAccess);
      this.cancelAddRole();
    } catch (error) {
      this.roleError.set(getMessage(error));
    }
  }

  cancelAddRole(): void {
    this.adding.set(false);
    this.roleError.set('');
    this.newRoleName = '';
    this.newRoleAccess = 'customer';
  }

  editing = signal<string | null>(null);
  deleting = signal<string | null>(null);
  editName = '';
  editPassword = '';
  editRole = 'customer';

  startEdit(user: User): void {
    this.deleting.set(null);
    this.editing.set(user.username);
    this.editName = user.name;
    this.editPassword = '';
    this.editRole = user.role;
  }

  async saveEdit(username: string): Promise<void> {
    const name = this.editName.trim();
    if (!name) {
      return;
    }
    try {
      await this.userService.updateUser(username, name, this.editRole, this.editPassword);
      this.editing.set(null);
    } catch (error) {
      this.errors.show(error);
    }
  }

  async confirmDelete(username: string): Promise<void> {
    try {
      await this.userService.deleteUser(username);
    } catch (error) {
      this.errors.show(error);
    }
    this.deleting.set(null);
  }

  readonly users = computed(() => {
    const term = this.search().trim().toLowerCase();
    const role = this.roleFilter();
    const [key, direction] = this.sort().split('-') as ['name' | 'role', 'asc' | 'desc'];
    const sign = direction === 'asc' ? 1 : -1;
    return this.userService
      .users()
      .filter(u => role === 'all' || u.role === role)
      .filter(u => u.name.toLowerCase().includes(term) || u.username.toLowerCase().includes(term))
      .sort((a, b) => sign * a[key].localeCompare(b[key]) || a.name.localeCompare(b.name));
  });
}
