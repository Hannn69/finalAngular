import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { getMessage } from '../../services/error.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html'
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  username = '';
  password = '';
  error = signal('');

  async submit(): Promise<void> {
    try {
      await this.auth.login(this.username.trim(), this.password);
      this.router.navigate(['/products']);
    } catch (error) {
      this.error.set(getMessage(error));
    }
  }
}
