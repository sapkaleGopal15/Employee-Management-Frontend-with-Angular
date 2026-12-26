import {
  Component,
  Output,
  EventEmitter
} from '@angular/core';


@Component({
  selector: 'app-logout-modal',

  imports: [],

  templateUrl: './logout-modal.html',

  styleUrl: './logout-modal.css'
})
export class LogoutModal {

  @Output() confirmed =
    new EventEmitter<void>();


  confirmLogout(): void {

    this.confirmed.emit();

  }

}