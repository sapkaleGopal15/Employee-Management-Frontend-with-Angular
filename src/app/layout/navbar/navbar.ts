import {
  Component,
  Input,
  Output,
  EventEmitter,
  inject
} from '@angular/core';

import { AsyncPipe } from '@angular/common';

import { AuthService } from
  '../../core/services/auth.service';


@Component({
  selector: 'app-navbar',

  imports: [
    AsyncPipe
  ],

  templateUrl: './navbar.html',

  styleUrl: './navbar.css'
})
export class Navbar {

  private readonly authService =
    inject(AuthService);


  @Input() pageTitle = 'Dashboard';


  @Output() toggleSidebar =
    new EventEmitter<void>();

  @Output() logoutRequested =
    new EventEmitter<void>();


  readonly currentUser$ =
    this.authService.currentUser$;


  onToggleSidebar(): void {

    this.toggleSidebar.emit();

  }


  onLogout(): void {

    this.logoutRequested.emit();

  }


  getInitials(name: string): string {

    return name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase();

  }

}