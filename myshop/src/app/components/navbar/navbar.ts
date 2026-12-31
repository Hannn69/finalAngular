import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  host: { '(document:click)': 'closeOnOutsideClick($event)' }
})
export class Navbar {
  protected theme = inject(ThemeService);
  protected auth = inject(AuthService);
  private router = inject(Router);
  protected menuOpen = signal(false);
  private menu = viewChild<ElementRef<HTMLElement>>('menu');

  closeOnOutsideClick(event: Event): void {
    if (!this.menu()?.nativeElement.contains(event.target as Node)) {
      this.menuOpen.set(false);
    }
  }

  async logout(): Promise<void> {
    this.menuOpen.set(false);
    await this.auth.logout();
    this.router.navigate(['/login']);
  }
}
