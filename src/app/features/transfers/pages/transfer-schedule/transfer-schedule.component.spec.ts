import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import {
  By,
} from '@angular/platform-browser';

import {
  provideRouter,
} from '@angular/router';

import {
  MatDivider,
} from '@angular/material/divider';

import {
  of,
  Subject,
  throwError,
} from 'rxjs';

import {
  vi,
} from 'vitest';

import { CommonModule } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import {
  DateService,
} from '../../../../shared/services/date.service';

import {
  NotificationService,
} from '../../../../shared/services/notification.service';

import {
  ApiErrorModel,
} from '../../../../core/models/api-error.model';

import {
  TransferService,
} from '../../services/transfer.service';

import {
  TransferResponse,
} from '../../models/transfer.response';

import {
  TransferFeeSimulationResponse,
} from '../../models/transfer-fee-simulation.response';

import {
  TransferScheduleComponent,
} from './transfer-schedule.component';

describe('TransferScheduleComponent', () => {

  let fixture:
    ComponentFixture<TransferScheduleComponent>;

  let component: TransferScheduleComponent;

  const today = '2026-12-24';

  const simulation: TransferFeeSimulationResponse = {
    transferAmount: '1000.00',
    feeAmount: '28.00',
    totalAmount: '1028.00',
    fixedFee: '3.00',
    percentageRate: '0.025',
    daysInAdvance: 0,
    transferDate: today,
    scheduleDate: today,
  };

  const transfer: TransferResponse = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    sourceAccount: '0000000001',
    destinationAccount: '0000000002',
    transferAmount: '1000.00',
    feeAmount: '28.00',
    totalAmount: '1028.00',
    transferDate: today,
    scheduleDate: today,
  };

  const transferService = {
    simulate: vi.fn(),
    create: vi.fn(),
  };

  const notificationService = {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  };

  function inputFor(field: string): HTMLInputElement {

    const element: HTMLElement = fixture.nativeElement;

    const input = element.querySelector<HTMLInputElement>(
      `input[formControlName="${field}"]`,
    );

    if (!input) {
      throw new Error(`Input not found: ${field}`);
    }

    return input;
  }

  function enterValue(
    field: string,
    value: string,
    inputType = 'insertText',
  ): HTMLInputElement {

    const input = inputFor(field);

    input.value = value;

    input.dispatchEvent(
      new InputEvent('input', {
        bubbles: true,
        inputType,
      }),
    );

    return input;
  }

  function pasteValue(field: string, value: string): void {

    const input = inputFor(field);

    input.setSelectionRange(0, input.value.length);

    const event = new Event('paste', {
      bubbles: true,
      cancelable: true,
    });

    Object.defineProperty(event, 'clipboardData', {
      value: {
        getData: () => value,
      },
    });

    input.dispatchEvent(event);
  }

  it.each([
    'sourceAccount',
    'destinationAccount',
  ] as const)(
    'deve filtrar caracteres invalidos da conta %s',
    (field) => {

      const input = enterValue(
        field,
        '00000A00001',
      );

      expect(input.value).toBe('0000000001');

      expect(component.form.controls[field].value)
        .toBe('0000000001');
    },
  );

  it('deve limitar ambos os campos a dez caracteres', () => {

    expect(inputFor('sourceAccount').maxLength).toBe(10);
    expect(inputFor('destinationAccount').maxLength).toBe(10);
  });

  it('deve impedir valor de conta superior ao limite', () => {

    enterValue('sourceAccount', '00000000001');

    expect(component.form.controls.sourceAccount.value)
      .toBe('');

    expect(component.form.controls.sourceAccount.invalid)
      .toBe(true);
  });

  it('deve aceitar colagem de conta com dez digitos', () => {

    pasteValue('sourceAccount', '0000000001');

    expect(component.form.controls.sourceAccount.value)
      .toBe('0000000001');
  });

  it.each([
    '00000000001',
    '00000A00001',
  ])(
    'deve rejeitar colagem invalida da conta %s',
    (value) => {

      pasteValue('sourceAccount', value);

      expect(component.form.controls.sourceAccount.value)
        .toBe('');
    },
  );

  it('deve formatar o valor durante a digitacao sequencial', () => {

    const input = enterValue('transferAmount', '1');

    expect(input.value).toBe('0,01');

    enterValue('transferAmount', input.value + '2');

    expect(input.value).toBe('0,12');

    enterValue('transferAmount', input.value + '3');

    expect(input.value).toBe('1,23');

    enterValue('transferAmount', input.value + '4');

    expect(input.value).toBe('12,34');
  });

  it.each([
    ['1', '0,01'],
    ['123456', '1.234,56'],
    [
      '9999999999999999999',
      '99.999.999.999.999.999,99',
    ],
  ])(
    'deve formatar imediatamente %s como %s',
    (value, expected) => {

      const input = enterValue('transferAmount', value);

      expect(input.value).toBe(expected);

      expect(component.form.controls.transferAmount.value)
        .toBe(expected);
    },
  );

  it('deve permitir limpar o valor monetario', () => {

    enterValue('transferAmount', '1');

    enterValue(
      'transferAmount',
      '0,0',
      'deleteContentBackward',
    );

    expect(component.form.controls.transferAmount.value)
      .toBe('');
  });

  it('deve preservar valor brasileiro colado', () => {

    pasteValue('transferAmount', 'R$ 1.234,56');

    expect(component.form.controls.transferAmount.value)
      .toBe('1.234,56');
  });

  it('deve rejeitar colagem monetaria invalida', () => {

    pasteValue('transferAmount', '1,234');

    expect(component.form.controls.transferAmount.value)
      .toBe('');
  });

  it('deve preservar o contrato decimal da simulacao', () => {

    fillForm();

    enterValue('transferAmount', '100000');

    component.simulate();

    expect(transferService.simulate)
      .toHaveBeenCalledWith({
        transferAmount: '1000.00',
        transferDate: today,
      });
  });

  // C01.6.B5.R2 - Cobertura complementar das mascaras

  function dispatchMoneyBeforeInput(
    inputType: string,
    data: string | null,
  ): InputEvent {
    const input = inputFor('transferAmount');

    const event = new InputEvent('beforeinput', {
      bubbles: true,
      cancelable: true,
      inputType,
      data,
    });

    input.dispatchEvent(event);

    return event;
  }

  it.each(['a', '-', ',', '.'])(
    'deve bloquear caractere monetario invalido %s',
    (value) => {
      const event = dispatchMoneyBeforeInput(
        'insertText',
        value,
      );

      expect(event.defaultPrevented).toBe(true);
    },
  );

  it('deve permitir digitacao numerica no valor', () => {
    const event = dispatchMoneyBeforeInput(
      'insertText',
      '7',
    );

    expect(event.defaultPrevented).toBe(false);
  });

  it('deve permitir exclusao de digito monetario', () => {
    const event = dispatchMoneyBeforeInput(
      'deleteContentBackward',
      null,
    );

    expect(event.defaultPrevented).toBe(false);
  });

  it('deve preservar evento de entrada sem dados', () => {
    const event = dispatchMoneyBeforeInput(
      'insertText',
      null,
    );

    expect(event.defaultPrevented).toBe(false);
  });

  it('deve aceitar evento de entrada convencional', () => {
    const event = new Event('beforeinput', {
      cancelable: true,
    });

    component.allowMoneyInput(event);

    expect(event.defaultPrevented).toBe(false);
  });

  it('deve limpar completamente o campo monetario', () => {
    enterValue('transferAmount', '12345');

    enterValue(
      'transferAmount',
      '',
      'deleteContentBackward',
    );

    expect(inputFor('transferAmount').value).toBe('');

    expect(
      component.form.controls.transferAmount.value,
    ).toBe('');

    expect(
      component.form.controls.transferAmount.invalid,
    ).toBe(true);
  });

  it('deve invalidar valor monetario zerado', () => {
    const input = enterValue(
      'transferAmount',
      '0',
    );

    expect(input.value).toBe('0,00');

    expect(
      component.form.controls.transferAmount.invalid,
    ).toBe(true);
  });

  it('deve invalidar entrada monetaria nao numerica', () => {
    enterValue(
      'transferAmount',
      'abc',
    );

    expect(
      component.form.controls.transferAmount.invalid,
    ).toBe(true);
  });

  it('deve aceitar colagem monetaria sem simbolo', () => {
    pasteValue(
      'transferAmount',
      '2.345,67',
    );

    expect(
      component.form.controls.transferAmount.value,
    ).toBe('2.345,67');

    expect(
      component.form.controls.transferAmount.valid,
    ).toBe(true);

    expect(
      component.form.controls.transferAmount.dirty,
    ).toBe(true);
  });

  it('deve rejeitar colagem de valor zerado', () => {
    enterValue(
      'transferAmount',
      '10000',
    );

    pasteValue(
      'transferAmount',
      '0,00',
    );

    expect(
      component.form.controls.transferAmount.value,
    ).toBe('100,00');

    expect(
      notificationService.warning,
    ).toHaveBeenCalled();
  });

  it('deve rejeitar colagem monetaria vazia', () => {
    enterValue(
      'transferAmount',
      '10000',
    );

    pasteValue('transferAmount', '');

    expect(
      component.form.controls.transferAmount.value,
    ).toBe('100,00');

    expect(
      notificationService.warning,
    ).toHaveBeenCalled();
  });

  it('deve invalidar conta com nove digitos', () => {
    enterValue(
      'destinationAccount',
      '123456789',
    );

    expect(
      component.form.controls.destinationAccount.invalid,
    ).toBe(true);
  });

  it('deve preservar conta numerica valida', () => {
    enterValue(
      'destinationAccount',
      '0000000002',
    );

    expect(
      component.form.controls.destinationAccount.value,
    ).toBe('0000000002');

    expect(
      component.form.controls.destinationAccount.valid,
    ).toBe(true);
  });

  it('deve preservar conta apos colagem vazia', () => {
    enterValue(
      'sourceAccount',
      '0000000001',
    );

    pasteValue('sourceAccount', '');

    expect(
      component.form.controls.sourceAccount.value,
    ).toBe('0000000001');

    expect(
      notificationService.warning,
    ).toHaveBeenCalled();
  });

  it('deve substituir apenas os digitos selecionados', () => {
    const input = enterValue(
      'sourceAccount',
      '1234567890',
    );

    input.setSelectionRange(2, 5);

    const event = new Event('paste', {
      bubbles: true,
      cancelable: true,
    });

    Object.defineProperty(event, 'clipboardData', {
      value: {
        getData: () => '999',
      },
    });

    input.dispatchEvent(event);

    expect(
      component.form.controls.sourceAccount.value,
    ).toBe('1299967890');

    expect(input.selectionStart).toBe(5);

    expect(event.defaultPrevented).toBe(true);
  });

  it('deve rejeitar colagem sem informacoes de clipboard', () => {
    const input = inputFor('sourceAccount');

    const event = new Event('paste', {
      bubbles: true,
      cancelable: true,
    });

    input.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);

    expect(
      notificationService.warning,
    ).toHaveBeenCalled();
  });

  it('deve preservar valor apos evento sem clipboard', () => {
    enterValue('transferAmount', '10000');

    const input = inputFor('transferAmount');

    const event = new Event('paste', {
      bubbles: true,
      cancelable: true,
    });

    input.dispatchEvent(event);

    expect(
      component.form.controls.transferAmount.value,
    ).toBe('100,00');

    expect(
      notificationService.warning,
    ).toHaveBeenCalled();
  });

  function fillForm(): void {

    component.form.setValue({
      sourceAccount: '0000000001',
      destinationAccount: '0000000002',
      transferAmount: '1.000,00',
      transferDate: today,
    });
  }

  function simulateSuccessfully(): void {

    fillForm();

    component.simulate();
  }

  beforeEach(async () => {

    vi.resetAllMocks();

    transferService.simulate.mockReturnValue(
      of(simulation),
    );

    transferService.create.mockReturnValue(
      of(transfer),
    );

    const dateService = new DateService();

    vi.spyOn(dateService, 'today')
      .mockReturnValue(today);

    await TestBed.configureTestingModule({

      declarations: [
        TransferScheduleComponent,
      ],

      imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterLink,
        MatButtonModule,
        MatDividerModule,
        MatFormFieldModule,
        MatInputModule,
        MatProgressBarModule,
      ],

      providers: [
        provideRouter([
          {
            path: 'transfers/statement',
            component: TransferScheduleComponent,
          },
        ]),
        provideLocationMocks(),

        {
          provide: TransferService,
          useValue: transferService,
        },

        {
          provide: NotificationService,
          useValue: notificationService,
        },

        {
          provide: DateService,
          useValue: dateService,
        },
      ],

      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,

    }).compileComponents();

    fixture = TestBed.createComponent(
      TransferScheduleComponent,
    );

    component = fixture.componentInstance;

    fixture.detectChanges();

    await fixture.whenStable();

    fixture.detectChanges();
  });

  it('deve criar a página de agendamento', () => {

    expect(component).toBeTruthy();
  });

  it('deve apresentar o título da página', () => {

    const element: HTMLElement =
      fixture.nativeElement;

    expect(
      element.querySelector('h1')?.textContent,
    ).toContain('Agendar transferência');
  });

  it('deve apresentar o resumo financeiro', () => {

    const element: HTMLElement =
      fixture.nativeElement;

    expect(
      element.querySelector('.summary-card')?.textContent,
    ).toContain('Resumo financeiro');

    expect(
      fixture.debugElement.query(
        By.directive(MatDivider),
      ),
    ).not.toBeNull();
  });

  it('deve iniciar com formulário inválido', () => {

    expect(component.form.invalid).toBe(true);
  });

  it('deve iniciar com a data atual', () => {

    expect(
      component.form.controls.transferDate.value,
    ).toBe(today);
  });

  it('deve calcular o limite de 50 dias', () => {

    expect(component.maximumDate)
      .toBe('2027-02-12');
  });

  it('deve impedir simulação com formulário vazio', () => {

    component.simulate();

    expect(
      transferService.simulate,
    ).not.toHaveBeenCalled();
  });

  it('deve aceitar contas válidas com zeros à esquerda', () => {

    fillForm();

    expect(component.form.valid).toBe(true);

    expect(
      component.form.controls.sourceAccount.value,
    ).toBe('0000000001');
  });

  it('deve rejeitar conta com menos de dez dígitos', () => {

    fillForm();

    component.form.controls.sourceAccount
      .setValue('123');

    expect(component.form.invalid).toBe(true);
  });

  it('deve rejeitar contas iguais', () => {

    fillForm();

    component.form.controls.destinationAccount
      .setValue('0000000001');

    expect(
      component.form.hasError('sameAccounts'),
    ).toBe(true);
  });

  it('deve rejeitar valor zero', () => {

    fillForm();

    component.form.controls.transferAmount
      .setValue('0,00');

    expect(component.form.invalid).toBe(true);
  });

  it('deve rejeitar data passada', () => {

    fillForm();

    component.form.controls.transferDate
      .setValue('2026-12-23');

    expect(component.form.invalid).toBe(true);
  });

  it('deve aceitar exatamente cinquenta dias', () => {

    fillForm();

    component.form.controls.transferDate
      .setValue('2027-02-12');

    expect(component.form.valid).toBe(true);
  });

  it('deve rejeitar cinquenta e um dias', () => {

    fillForm();

    component.form.controls.transferDate
      .setValue('2027-02-13');

    expect(
      component.form.controls.transferDate
        .hasError('feeNotApplicable'),
    ).toBe(true);
  });

  it('deve enviar valor decimal normalizado na simulação', () => {

    simulateSuccessfully();

    expect(
      transferService.simulate,
    ).toHaveBeenCalledWith({
      transferAmount: '1000.00',
      transferDate: today,
    });
  });

  it('deve preservar a simulação retornada pelo servidor', () => {

    simulateSuccessfully();

    expect(component.simulation()).toEqual(simulation);

    expect(component.canConfirm).toBe(true);
  });

  it('deve impedir confirmação sem simulação', () => {

    fillForm();

    component.confirm();

    expect(
      transferService.create,
    ).not.toHaveBeenCalled();
  });

  it.each([
    ['sourceAccount', '0000000003'],
    ['destinationAccount', '0000000004'],
    ['transferAmount', '2.000,00'],
    ['transferDate', '2026-12-25'],
  ] as const)(
    'deve invalidar simulação ao alterar %s',
    (field, value) => {

      simulateSuccessfully();

      component.form.controls[field]
        .setValue(value);

      expect(component.simulation()).toBeNull();

      expect(component.canConfirm).toBe(false);
    },
  );

  it('deve cancelar simulação pendente após alteração', () => {

    const pending =
      new Subject<TransferFeeSimulationResponse>();

    transferService.simulate.mockReturnValue(
      pending,
    );

    fillForm();

    component.simulate();

    expect(component.isSimulating()).toBe(true);

    component.form.controls.transferAmount
      .setValue('2.000,00');

    pending.next(simulation);

    expect(component.simulation()).toBeNull();

    expect(component.isSimulating()).toBe(false);
  });

  it('deve impedir duas simulações simultâneas', () => {

    const pending =
      new Subject<TransferFeeSimulationResponse>();

    transferService.simulate.mockReturnValue(
      pending,
    );

    fillForm();

    component.simulate();

    component.simulate();

    expect(
      transferService.simulate,
    ).toHaveBeenCalledTimes(1);

    pending.complete();
  });

  it('deve rejeitar simulação incompatível com o valor solicitado', () => {

    transferService.simulate.mockReturnValue(
      of({
        ...simulation,
        transferAmount: '2000.00',
      }),
    );

    simulateSuccessfully();

    expect(component.simulation()).toBeNull();

    expect(
      component.operationError()?.code,
    ).toBe('INVALID_RESPONSE');
  });

  it('deve confirmar com os dados corretos', () => {

    simulateSuccessfully();

    component.confirm();

    expect(
      transferService.create,
    ).toHaveBeenCalledWith({
      sourceAccount: '0000000001',
      destinationAccount: '0000000002',
      transferAmount: '1000.00',
      transferDate: today,
    });
  });

  it('deve apresentar a transferência confirmada', () => {

    simulateSuccessfully();

    component.confirm();

    expect(
      component.completedTransfer(),
    ).toEqual(transfer);

    expect(
      notificationService.success,
    ).toHaveBeenCalledTimes(1);
  });

  it('deve impedir confirmação duplicada', () => {

    const pending =
      new Subject<TransferResponse>();

    transferService.create.mockReturnValue(
      pending,
    );

    simulateSuccessfully();

    component.confirm();

    component.confirm();

    expect(
      transferService.create,
    ).toHaveBeenCalledTimes(1);

    pending.next(transfer);

    pending.complete();
  });

  it('deve bloquear formulário durante confirmação', () => {

    const pending =
      new Subject<TransferResponse>();

    transferService.create.mockReturnValue(
      pending,
    );

    simulateSuccessfully();

    component.confirm();

    expect(component.form.disabled).toBe(true);

    expect(component.isSubmitting()).toBe(true);

    pending.next(transfer);

    pending.complete();
  });

  it('deve tratar ausência de taxa na simulação', () => {

    transferService.simulate.mockReturnValue(
      throwError(() =>
        new ApiErrorModel(
          422,
          'FEE_NOT_APPLICABLE',
          'Taxa não aplicável',
          'Não existe taxa para a data informada.',
        ),
      ),
    );

    simulateSuccessfully();

    expect(component.canConfirm).toBe(false);

    expect(
      component.operationError()?.code,
    ).toBe('FEE_NOT_APPLICABLE');
  });

  it('deve liberar formulário após rejeição conhecida', () => {

    transferService.create.mockReturnValue(
      throwError(() =>
        new ApiErrorModel(
          400,
          'INVALID_TRANSFER',
          'Transferência inválida',
          'Dados inválidos.',
        ),
      ),
    );

    simulateSuccessfully();

    component.confirm();

    expect(component.form.enabled).toBe(true);

    expect(component.simulation()).toBeNull();

    expect(
      component.confirmationUncertain(),
    ).toBe(false);
  });

  it.each([
    [0, 'NETWORK_ERROR'],
    [500, 'INTERNAL_SERVER_ERROR'],
    [0, 'INVALID_RESPONSE'],
    [0, 'UNEXPECTED_ERROR'],
  ] as const)(
    'deve bloquear nova confirmação após falha ambígua %s %s',
    (status, code) => {

      transferService.create.mockReturnValue(
        throwError(() =>
          new ApiErrorModel(
            status,
            code,
            'Falha',
            'Não foi possível concluir a operação.',
          ),
        ),
      );

      simulateSuccessfully();

      component.confirm();

      expect(
        component.confirmationUncertain(),
      ).toBe(true);

      expect(component.form.disabled).toBe(true);

      component.confirm();

      component.simulate();

      component.startNewTransfer();

      expect(
        transferService.create,
      ).toHaveBeenCalledTimes(1);

      expect(component.form.disabled).toBe(true);
    },
  );

  it('deve permitir novo agendamento após sucesso', () => {

    simulateSuccessfully();

    component.confirm();

    component.startNewTransfer();

    expect(
      component.completedTransfer(),
    ).toBeNull();

    expect(component.form.enabled).toBe(true);

    expect(
      component.form.controls.sourceAccount.value,
    ).toBe('');

    expect(component.simulation()).toBeNull();
  });

  it('deve formatar valor monetário sem perda de precisão', () => {

    expect(
      component.formatMoney(
        '99999999999999999.99',
      ),
    ).toBe('R$ 99.999.999.999.999.999,99');
  });

  it.each([
    ['0.025', '2,5%'],
    ['0.082', '8,2%'],
    ['0.069', '6,9%'],
    ['0.047', '4,7%'],
    ['0.017', '1,7%'],
    ['0.000', '0%'],
    ['0.025000', '2,5%'],
    ['0.0001', '0,01%'],
    ['1.000000', '100%'],
  ])(
    'deve formatar percentual %s como %s',
    (rate, expected) => {

      expect(
        component.formatPercentage(rate),
      ).toBe(expected);
    },
  );

  it('deve formatar a data no padrão brasileiro', () => {

    expect(
      component.formatDate(today),
    ).toBe('24/12/2026');
  });

  it('deve apresentar erro de campo retornado pela API', () => {

    transferService.create.mockReturnValue(
      throwError(() =>
        new ApiErrorModel(
          400,
          'VALIDATION_ERROR',
          'Erro de validação',
          'Verifique os campos.',
          [
            {
              field: 'sourceAccount',
              message: 'Conta inválida.',
            },
          ],
        ),
      ),
    );

    simulateSuccessfully();

    component.confirm();

    expect(
      component.fieldMessages('sourceAccount'),
    ).toContain('Conta inválida.');
  });
});
