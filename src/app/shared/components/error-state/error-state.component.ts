import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';

@Component({
  selector: 'app-error-state',
  standalone: false,
  templateUrl: './error-state.component.html',
  styleUrl: './error-state.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorStateComponent {

  @Input()
  title = 'Não foi possível carregar os dados';

  @Input()
  message = 'Tente novamente mais tarde.';

  @Input()
  retryLabel = 'Tentar novamente';

  @Input()
  showRetry = false;

  @Output()
  readonly retry = new EventEmitter<void>();

  executeRetry(): void {

    if (this.showRetry) {

      this.retry.emit();
    }
  }
}
