import { Component, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.css'
})
export class ConfirmDialog {
  @ViewChild('dialog', { static: true }) private dialog!: ElementRef<HTMLDialogElement>;
  readonly title = signal('');
  readonly message = signal('');
  readonly actionLabel = signal('Confirm');
  private action: (() => void) | null = null;

  open(title: string, message: string, action: () => void, actionLabel = 'Confirm'): void {
    this.title.set(title);
    this.message.set(message);
    this.actionLabel.set(actionLabel);
    this.action = action;
    this.dialog.nativeElement.showModal();
  }

  cancel(): void {
    this.dialog.nativeElement.close();
    this.action = null;
  }

  confirm(): void {
    const action = this.action;
    this.cancel();
    action?.();
  }
}
