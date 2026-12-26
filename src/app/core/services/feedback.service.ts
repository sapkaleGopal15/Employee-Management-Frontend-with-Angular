import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class FeedbackService {
  readonly notice = signal<{ text: string; error: boolean } | null>(null);

  success(text: string): void {
    this.notice.set({ text, error: false });
  }

  error(error: unknown): void {
    this.notice.set({
      text: error instanceof Error ? error.message : String(error),
      error: true
    });
  }

  clear(): void {
    this.notice.set(null);
  }
}
