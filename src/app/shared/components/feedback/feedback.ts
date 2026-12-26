import { Component, inject } from '@angular/core';
import { FeedbackService } from '../../../core/services/feedback.service';

@Component({
  selector: 'app-feedback',
  standalone: true,
  templateUrl: './feedback.html'
})
export class Feedback {
  readonly feedback = inject(FeedbackService);
}
