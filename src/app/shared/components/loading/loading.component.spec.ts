import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import {
  By,
} from '@angular/platform-browser';

import {
  MatProgressSpinner,
  MatProgressSpinnerModule,
} from '@angular/material/progress-spinner';

import {
  LoadingComponent,
} from './loading.component';

describe('LoadingComponent', () => {

  let fixture: ComponentFixture<LoadingComponent>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      declarations: [LoadingComponent],
      imports: [MatProgressSpinnerModule],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();

    fixture = TestBed.createComponent(LoadingComponent);

    fixture.detectChanges();
  });

  it('deve criar o componente', () => {

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('deve apresentar indicador de carregamento', () => {

    expect(
      fixture.debugElement.query(
        By.directive(MatProgressSpinner),
      ),
    ).toBeTruthy();
  });

  it('deve apresentar título padrão', () => {

    expect(
      fixture.nativeElement.querySelector('h2').textContent,
    ).toContain('Carregando informações');
  });

  it('deve apresentar título personalizado', () => {

    fixture.componentRef.setInput(
      'title',
      'Carregando extrato',
    );

    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('h2').textContent,
    ).toContain('Carregando extrato');
  });

  it('deve apresentar mensagem personalizada', () => {

    fixture.componentRef.setInput(
      'message',
      'Consultando agendamentos.',
    );

    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('p').textContent,
    ).toContain('Consultando agendamentos.');
  });

  it('deve sinalizar carregamento para acessibilidade', () => {

    const element = fixture.nativeElement.querySelector(
      '[role="status"]',
    );

    expect(element.getAttribute('aria-busy')).toBe('true');

    expect(element.getAttribute('aria-live')).toBe('polite');
  });
});
