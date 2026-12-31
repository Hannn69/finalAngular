import { Injectable, signal } from '@angular/core';

export function getMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

// The red message at the top of the page (see app.html)
@Injectable({ providedIn: 'root' })
export class ErrorService {
  readonly message = signal('');
  private timer?: ReturnType<typeof setTimeout>;

  show(error: unknown): void {
    this.message.set(getMessage(error));
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.message.set(''), 4000);
  }
}
