import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'transfers/schedule',
      },
      {
        path: 'transfers',
        loadChildren: () =>
          import('./features/transfers/transfers.module')
            .then((module) => module.TransfersModule),
      },
      {
        path: 'not-found',
        loadChildren: () =>
          import('./features/not-found/not-found.module')
            .then((module) => module.NotFoundModule),
      },
      {
        path: '**',
        redirectTo: 'not-found',
      },
    ],
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      scrollPositionRestoration: 'top',
    }),
  ],
  exports: [
    RouterModule,
  ],
})
export class AppRoutingModule { }
