import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import {
  MatButtonModule,
} from '@angular/material/button';

import {
  vi,
} from 'vitest';

import {
  ErrorStateComponent,
} from './error-state.component';

describe('ErrorStateComponent', () => {

  let fixture: ComponentFixture<ErrorStateComponent>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      declarations: [ErrorStateComponent],
      imports: [MatButtonModule],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();

    fixture = TestBed.createComponent(ErrorStateComponent);

    fixture.detectChanges();
  });

  it('deve criar o componente', () => {

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('deve apresentar título padrão', () => {

    expect(
      fixture.nativeElement.querySelector('h2').textContent,
    ).toContain('Não foi possível carregar os dados');
  });

  it('deve apresentar título personalizado', () => {

    fixture.componentRef.setInput(
      'title',
      'Falha de comunicação',
    );

    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('h2').textContent,
    ).toContain('Falha de comunicação');
  });

  it('deve apresentar mensagem personalizada', () => {

    fixture.componentRef.setInput(
      'message',
      'Verifique sua conexão.',
    );

    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('p').textContent,
    ).toContain('Verifique sua conexão.');
  });

  it('deve apresentar alerta acessível', () => {

    expect(
      fixture.nativeElement.querySelector('[role="alert"]'),
    ).toBeTruthy();
  });

  it('não deve apresentar repetição por padrão', () => {

    expect(
      fixture.nativeElement.querySelector('button'),
    ).toBeNull();
  });

  it('deve apresentar repetição quando autorizada', () => {

    fixture.componentRef.setInput('showRetry', true);

    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('button').textContent,
    ).toContain('Tentar novamente');
  });

  it('deve emitir evento de repetição autorizada', () => {

    const listener = vi.fn();

    fixture.componentInstance.retry.subscribe(listener);

    fixture.componentRef.setInput('showRetry', true);

    fixture.detectChanges();

    fixture.nativeElement.querySelector('button').click();

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('não deve emitir repetição quando desautorizada', () => {

    const listener = vi.fn();

    fixture.componentInstance.retry.subscribe(listener);

    fixture.componentInstance.executeRetry();

    expect(listener).not.toHaveBeenCalled();
  });
});
