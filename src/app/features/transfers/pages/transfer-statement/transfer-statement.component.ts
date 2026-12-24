import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';

@Component({
  selector: 'app-transfer-statement',
  standalone: false,
  templateUrl: './transfer-statement.component.html',
  styleUrl: './transfer-statement.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferStatementComponent { }
