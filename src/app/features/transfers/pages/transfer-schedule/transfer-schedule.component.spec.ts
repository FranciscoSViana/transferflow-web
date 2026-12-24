import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import {
  MatDivider,
  MatDividerModule,
} from '@angular/material/divider';

import {
  TransferScheduleComponent,
} from './transfer-schedule.component';

describe('TransferScheduleComponent', () => {
  let fixture: ComponentFixture<TransferScheduleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        TransferScheduleComponent,
      ],
      imports: [
        MatDividerModule,
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();

    fixture = TestBed.createComponent(
      TransferScheduleComponent,
    );

    fixture.detectChanges();

    await fixture.whenStable();

    fixture.detectChanges();
  });

  it('deve criar a página de agendamento', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('deve apresentar o título da página', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(
      element.querySelector('h1')?.textContent,
    ).toContain('Agendar transferência');
  });

  it('deve apresentar o resumo financeiro', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(
      element.querySelector('.summary-card')?.textContent,
    ).toContain('Resumo financeiro');

    expect(
      fixture.debugElement.query(
        By.directive(MatDivider),
      ),
    ).not.toBeNull();
  });
});
