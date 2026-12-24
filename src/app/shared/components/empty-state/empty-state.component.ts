import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: false,
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateComponent {

  @Input()
  title = 'Nenhum registro encontrado';

  @Input()
  message = 'Não existem informações para apresentar.';

  @Input()
  actionLabel = '';

  @Output()
  readonly action = new EventEmitter<void>();

  executeAction(): void {

    this.action.emit();
  }
}
