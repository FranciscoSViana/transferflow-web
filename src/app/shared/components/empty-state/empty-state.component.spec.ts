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
  EmptyStateComponent,
} from './empty-state.component';

describe('EmptyStateComponent', () => {

  let fixture: ComponentFixture<EmptyStateComponent>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      declarations: [EmptyStateComponent],
      imports: [MatButtonModule],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();

    fixture = TestBed.createComponent(EmptyStateComponent);

    fixture.detectChanges();
  });

  it('deve criar o componente', () => {

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('deve apresentar título padrão', () => {

    expect(
      fixture.nativeElement.querySelector('h2').textContent,
    ).toContain('Nenhum registro encontrado');
  });

  it('deve apresentar título personalizado', () => {

    fixture.componentRef.setInput(
      'title',
      'Nenhuma transferência',
    );

    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('h2').textContent,
    ).toContain('Nenhuma transferência');
  });

  it('deve apresentar mensagem personalizada', () => {

    fixture.componentRef.setInput(
      'message',
      'Realize seu primeiro agendamento.',
    );

    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('p').textContent,
    ).toContain('Realize seu primeiro agendamento.');
  });

  it('não deve apresentar botão sem ação configurada', () => {

    expect(
      fixture.nativeElement.querySelector('button'),
    ).toBeNull();
  });

  it('deve apresentar botão configurado', () => {

    fixture.componentRef.setInput(
      'actionLabel',
      'Novo agendamento',
    );

    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('button').textContent,
    ).toContain('Novo agendamento');
  });

  it('deve emitir evento ao clicar no botão', () => {

    const listener = vi.fn();

    fixture.componentInstance.action.subscribe(listener);

    fixture.componentRef.setInput(
      'actionLabel',
      'Novo agendamento',
    );

    fixture.detectChanges();

    fixture.nativeElement.querySelector('button').click();

    expect(listener).toHaveBeenCalledTimes(1);
  });
});
