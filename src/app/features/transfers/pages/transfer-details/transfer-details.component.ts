import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';

@Component({
  selector: 'app-transfer-details',
  standalone: false,
  templateUrl: './transfer-details.component.html',
  styleUrl: './transfer-details.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferDetailsComponent { }
