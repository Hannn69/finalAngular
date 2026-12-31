import { Component, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.html'
})
export class ProfilePage {
  protected auth = inject(AuthService);
}
