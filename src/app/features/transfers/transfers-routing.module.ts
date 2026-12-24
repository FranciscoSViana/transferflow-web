import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import {
  TransferScheduleComponent,
} from './pages/transfer-schedule/transfer-schedule.component';

import {
  TransferStatementComponent,
} from './pages/transfer-statement/transfer-statement.component';

import {
  TransferDetailsComponent,
} from './pages/transfer-details/transfer-details.component';

const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'schedule',
  },
  {
    path: 'schedule',
    component: TransferScheduleComponent,
    title: 'Agendamento | TransferFlow',
  },
  {
    path: 'statement',
    component: TransferStatementComponent,
    title: 'Extrato | TransferFlow',
  },
  {
    path: ':id/details',
    component: TransferDetailsComponent,
    title: 'Detalhes | TransferFlow',
  },
];

@NgModule({
  imports: [
    RouterModule.forChild(routes),
  ],
  exports: [
    RouterModule,
  ],
})
export class TransfersRoutingModule { }
