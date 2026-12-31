import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { getMessage } from '../../services/error.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-users',
  imports: [FormsModule],
  templateUrl: './users.html'
})
export class Users {
  protected userService = inject(UserService);

  name = signal('');
  username = signal('');
  password = signal('');
  role = signal('customer');
  error = signal('');

  async addUser(): Promise<void> {
    const name = this.name().trim();
    const username = this.username().trim();
    const password = this.password();
    if (!name || !username || !password) {
      this.error.set('Fill in name, username and password.');
      return;
    }
    try {
      await this.userService.addUser({ name, username, password, role: this.role() });
      this.name.set('');
      this.username.set('');
      this.password.set('');
      this.role.set('customer');
      this.error.set('');
    } catch (error) {
      this.error.set(getMessage(error));
    }
  }
}
