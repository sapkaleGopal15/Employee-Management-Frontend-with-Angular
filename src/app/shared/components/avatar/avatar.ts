import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-avatar',
  standalone: true,
  template: `<span class="avatar" [style.width.px]="size" [style.height.px]="size"
    [style.font-size.px]="size * 0.34">
    @if (image) {
      <img [src]="image" [alt]="name" (error)="imageFailed = true" [hidden]="imageFailed">
      @if (imageFailed) { {{ initials }} }
    } @else { {{ initials }} }
  </span>`,
  styles: [`.avatar{display:inline-grid;place-items:center;flex-shrink:0;vertical-align:middle;
  border-radius:50%;overflow:hidden;background:#dbeafe;color:#1d4ed8;font-weight:700}
  img{width:100%;height:100%;object-fit:cover;grid-area:1/1}`]
})
export class Avatar {
  @Input() name = '';
  @Input() size = 42;
  imageFailed = false;
  private source = '';
  @Input() set image(value: string | undefined) {
    const next = value ?? '';
    if (next !== this.source) this.imageFailed = false;
    this.source = next;
  }
  get image(): string { return this.source; }
  get initials(): string {
    return this.name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
      .map(word => word[0].toUpperCase()).join('') || '?';
  }
}
