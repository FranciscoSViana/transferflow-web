import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';

@Component({
  selector: 'app-transfer-schedule',
  standalone: false,
  templateUrl: './transfer-schedule.component.html',
  styleUrl: './transfer-schedule.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferScheduleComponent { }
