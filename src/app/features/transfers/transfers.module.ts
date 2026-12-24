import { NgModule } from '@angular/core';

import { SharedModule } from '../../shared/shared.module';
import { MaterialModule } from '../../shared/material/material.module';

import { TransfersRoutingModule } from './transfers-routing.module';

import { TransferScheduleComponent } from './pages/transfer-schedule/transfer-schedule.component';
import { TransferStatementComponent } from './pages/transfer-statement/transfer-statement.component';
import { TransferDetailsComponent } from './pages/transfer-details/transfer-details.component';

@NgModule({
  declarations: [
    TransferScheduleComponent,
    TransferStatementComponent,
    TransferDetailsComponent,
  ],
  imports: [
    SharedModule,
    MaterialModule,
    TransfersRoutingModule,
  ],
})
export class TransfersModule { }
