import {
  LOCALE_ID,
  NgModule,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';

import {
  registerLocaleData,
} from '@angular/common';

import localePt from '@angular/common/locales/pt';

import {
  BrowserModule,
} from '@angular/platform-browser';

import {
  MAT_DATE_LOCALE,
} from '@angular/material/core';

import {
  AppComponent,
} from './app.component';

import {
  AppRoutingModule,
} from './app-routing.module';

import {
  CoreModule,
} from './core/core.module';

import {
  LayoutModule,
} from './layout/layout.module';

registerLocaleData(localePt);

@NgModule({
  declarations: [
    AppComponent,
  ],
  imports: [
    BrowserModule,
    CoreModule,
    LayoutModule,
    AppRoutingModule,
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    {
      provide: LOCALE_ID,
      useValue: 'pt-BR',
    },
    {
      provide: MAT_DATE_LOCALE,
      useValue: 'pt-BR',
    },
  ],
  bootstrap: [
    AppComponent,
  ],
})
export class AppModule { }
