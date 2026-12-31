import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { getMessage } from '../../services/error.service';

@Component({
  selector: 'app-forgot-password',
  imports: [FormsModule, RouterLink],
  templateUrl: './forgot-password.html'
})
export class ForgotPassword {
  private auth = inject(AuthService);
  private router = inject(Router);

  name = '';
  username = '';
  password = '';
  error = signal('');

  async submit(): Promise<void> {
    const name = this.name.trim();
    const username = this.username.trim();
    if (!name || !username || !this.password) {
      this.error.set('Please fill in all fields.');
      return;
    }
    try {
      await this.auth.resetPassword(username, name, this.password);
      await this.auth.login(username, this.password);
      this.router.navigate(['/products']);
    } catch (error) {
      this.error.set(getMessage(error));
    }
  }
}
