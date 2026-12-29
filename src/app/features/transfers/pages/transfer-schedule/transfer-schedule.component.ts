import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';

import {
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';

import {
  takeUntilDestroyed,
} from '@angular/core/rxjs-interop';

import {
  finalize,
  Subscription,
} from 'rxjs';

import {
  ApiErrorModel,
} from '../../../../core/models/api-error.model';

import {
  ApiErrorService,
} from '../../../../core/services/api-error.service';

import {
  DateService,
} from '../../../../shared/services/date.service';

import {
  MoneyService,
} from '../../../../shared/services/money.service';

import {
  NotificationService,
} from '../../../../shared/services/notification.service';

import {
  accountNumberValidator,
} from '../../../../shared/validators/account-number.validator';

import {
  differentAccountsValidator,
} from '../../../../shared/validators/different-accounts.validator';

import {
  MoneyValidator,
} from '../../../../shared/validators/money.validator';

import {
  MAX_TRANSFER_ADVANCE_DAYS,
  transferDateValidator,
} from '../../../../shared/validators/transfer-date.validator';

import {
  CreateTransferRequest,
} from '../../models/create-transfer.request';

import {
  TransferResponse,
} from '../../models/transfer.response';

import {
  TransferFeeSimulationResponse,
} from '../../models/transfer-fee-simulation.response';

import {
  TransferService,
} from '../../services/transfer.service';

type TransferField =
  | 'sourceAccount'
  | 'destinationAccount'
  | 'transferAmount'
  | 'transferDate';

interface TransferScheduleForm {

  sourceAccount: FormControl<string>;

  destinationAccount: FormControl<string>;

  transferAmount: FormControl<string>;

  transferDate: FormControl<string>;
}

@Component({
  selector: 'app-transfer-schedule',
  standalone: false,
  templateUrl: './transfer-schedule.component.html',
  styleUrl: './transfer-schedule.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferScheduleComponent {

  private readonly transferService =
    inject(TransferService);

  private readonly dateService =
    inject(DateService);

  private readonly moneyService =
    inject(MoneyService);

  private readonly apiErrorService =
    inject(ApiErrorService);

  private readonly notificationService =
    inject(NotificationService);

  private readonly destroyRef =
    inject(DestroyRef);

  private simulationSubscription:
    Subscription | null = null;

  private simulatedRequest:
    CreateTransferRequest | null = null;

  readonly simulation =
    signal<TransferFeeSimulationResponse | null>(null);

  readonly completedTransfer =
    signal<TransferResponse | null>(null);

  readonly operationError =
    signal<ApiErrorModel | null>(null);

  readonly isSimulating = signal(false);

  readonly isSubmitting = signal(false);

  readonly confirmationUncertain = signal(false);

  readonly form = new FormGroup<TransferScheduleForm>(
    {
      sourceAccount: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          accountNumberValidator,
        ],
      }),

      destinationAccount: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          accountNumberValidator,
        ],
      }),

      transferAmount: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          MoneyValidator.transferAmount(
            this.moneyService,
          ),
        ],
      }),

      transferDate: new FormControl(
        this.dateService.today(),
        {
          nonNullable: true,
          validators: [
            Validators.required,
            transferDateValidator(
              this.dateService,
            ),
          ],
        },
      ),
    },
    {
      validators: [
        differentAccountsValidator(),
      ],
    },
  );

  constructor() {

    this.form.valueChanges.pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(() => {

      this.invalidateSimulation();

      this.operationError.set(null);
    });

    this.destroyRef.onDestroy(() => {

      this.simulationSubscription?.unsubscribe();
    });
  }

  get minimumDate(): string {

    return this.dateService.today();
  }

  get maximumDate(): string {

    return this.dateService.addDays(
      this.minimumDate,
      MAX_TRANSFER_ADVANCE_DAYS,
    );
  }

  get canConfirm(): boolean {

    return this.form.valid &&
      !this.isSimulating() &&
      !this.isSubmitting() &&
      !this.confirmationUncertain() &&
      this.completedTransfer() === null &&
      this.simulation() !== null &&
      this.simulatedRequest !== null;
  }

  simulate(): void {

    if (
      this.isSimulating() ||
      this.isSubmitting() ||
      this.confirmationUncertain() ||
      this.completedTransfer()
    ) {
      return;
    }

    this.operationError.set(null);

    this.invalidateSimulation();

    if (!this.validateForm()) {
      return;
    }

    const request = this.buildRequest();

    this.isSimulating.set(true);

    this.simulationSubscription =
      this.transferService.simulate({
        transferAmount: request.transferAmount,
        transferDate: request.transferDate,
      }).pipe(
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {
          this.isSimulating.set(false);
        }),
      ).subscribe({

        next: (
          response: TransferFeeSimulationResponse,
        ) => {

          if (
            !this.isCompatibleSimulation(
              request,
              response,
            )
          ) {

            this.handleSimulationError(
              this.apiErrorService.invalidResponse(),
            );

            return;
          }

          this.simulatedRequest = request;

          this.simulation.set(response);
        },

        error: (error: unknown) => {

          this.handleSimulationError(error);
        },
      });
  }

  confirm(): void {

    if (!this.canConfirm) {
      return;
    }

    if (!this.validateForm()) {

      this.invalidateSimulation();

      return;
    }

    const request = this.buildRequest();

    const simulation = this.simulation();

    if (
      !simulation ||
      !this.simulatedRequest ||
      !this.sameRequest(
        request,
        this.simulatedRequest,
      ) ||
      simulation.scheduleDate !== this.minimumDate
    ) {

      this.invalidateSimulation();

      this.notificationService.warning(
        'Os dados da simulação foram alterados ou expiraram. ' +
        'Realize uma nova simulação.',
      );

      return;
    }

    this.operationError.set(null);

    this.isSubmitting.set(true);

    this.form.disable({
      emitEvent: false,
    });

    this.transferService.create(request).pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => {

        this.isSubmitting.set(false);

        if (
          !this.completedTransfer() &&
          !this.confirmationUncertain()
        ) {

          this.form.enable({
            emitEvent: false,
          });
        }
      }),
    ).subscribe({

      next: (response: TransferResponse) => {

        this.completedTransfer.set(response);

        this.invalidateSimulation();

        this.notificationService.success(
          'Transferência agendada com sucesso.',
        );
      },

      error: (error: unknown) => {

        this.handleConfirmationError(error);
      },
    });
  }

  startNewTransfer(): void {

    if (
      this.isSubmitting() ||
      this.confirmationUncertain()
    ) {
      return;
    }

    this.invalidateSimulation();

    this.completedTransfer.set(null);

    this.operationError.set(null);

    this.form.enable({
      emitEvent: false,
    });

    this.form.reset({
      sourceAccount: '',
      destinationAccount: '',
      transferAmount: '',
      transferDate: this.minimumDate,
    });
  }

  maskAccount(
    event: Event,
    field: 'sourceAccount' | 'destinationAccount',
  ): void {

    const input = event.currentTarget;

    if (!(input instanceof HTMLInputElement)) {
      return;
    }

    const digits = input.value.replace(/\D/g, '');

    if (digits.length > 10) {

      input.value = '';

      this.form.controls[field].setValue('');

      this.notificationService.warning(
        'Informe uma conta com exatamente 10 digitos.',
      );

      return;
    }

    if (input.value === digits) {
      return;
    }

    const cursor = input.selectionStart ?? input.value.length;

    const normalizedCursor = input.value
      .slice(0, cursor)
      .replace(/\D/g, '')
      .length;

    input.value = digits;

    const control = this.form.controls[field];

    if (control.value !== digits) {

      control.setValue(digits, {
        emitModelToViewChange: false,
      });
    }

    input.setSelectionRange(
      normalizedCursor,
      normalizedCursor,
    );
  }

  pasteAccount(
    event: ClipboardEvent,
    field: 'sourceAccount' | 'destinationAccount',
  ): void {

    event.preventDefault();

    const input = event.currentTarget;

    if (!(input instanceof HTMLInputElement)) {
      return;
    }

    const pasted = event.clipboardData
      ?.getData('text/plain')
      .trim() ?? '';

    if (!/^\d+$/.test(pasted)) {

      this.notificationService.warning(
        'A conta deve conter somente numeros.',
      );

      return;
    }

    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;

    const candidate =
      input.value.slice(0, start) +
      pasted +
      input.value.slice(end);

    if (!/^\d{1,10}$/.test(candidate)) {

      this.notificationService.warning(
        'A conta deve conter no maximo 10 digitos.',
      );

      return;
    }

    const control = this.form.controls[field];

    control.markAsDirty();
    control.setValue(candidate);

    const cursor = start + pasted.length;

    input.setSelectionRange(cursor, cursor);
  }

  allowMoneyInput(event: Event): void {

    if (
      event instanceof InputEvent &&
      event.inputType === 'insertText' &&
      event.data !== null &&
      !/^\d+$/.test(event.data)
    ) {
      event.preventDefault();
    }
  }

  maskTransferAmount(event: Event): void {

    const input = event.currentTarget;

    if (!(input instanceof HTMLInputElement)) {
      return;
    }

    const value = input.value;

    if (!/^[\d.,]*$/.test(value)) {
      return;
    }

    const digits = value.replace(/\D/g, '');

    if (!digits) {

      this.form.controls.transferAmount.setValue('');
      return;
    }

    const minorUnits = BigInt(digits);

    if (
      minorUnits === 0n &&
      event instanceof InputEvent &&
      event.inputType.startsWith('delete')
    ) {
      this.form.controls.transferAmount.setValue('');
      return;
    }

    const normalized =
      this.moneyService.fromMinorUnits(minorUnits);

    const formatted = this.moneyService
      .formatCurrency(normalized)
      .slice('R$ '.length);

    const control = this.form.controls.transferAmount;

    input.value = formatted;

    if (control.value !== formatted) {

      control.setValue(formatted, {
        emitModelToViewChange: false,
      });
    }

    input.setSelectionRange(
      formatted.length,
      formatted.length,
    );
  }

  pasteTransferAmount(event: ClipboardEvent): void {

    event.preventDefault();

    let pasted = event.clipboardData
      ?.getData('text/plain')
      .trim() ?? '';

    if (pasted.startsWith('R$')) {
      pasted = pasted.slice(2).trim();
    }

    try {

      const normalized =
        this.moneyService.parseBrazilian(pasted);

      if (!this.moneyService.isValidTransferAmount(normalized)) {

        this.notificationService.warning(
          'Informe um valor monetario valido.',
        );

        return;
      }

      const formatted = this.moneyService
        .formatCurrency(normalized)
        .slice('R$ '.length);

      const control = this.form.controls.transferAmount;

      control.markAsDirty();
      control.setValue(formatted);

    } catch {

      this.notificationService.warning(
        'Informe um valor monetario valido.',
      );
    }
  }
  formatMoney(value: string): string {

    return this.moneyService.formatCurrency(value);
  }

  formatDate(value: string): string {

    return this.dateService.formatBrazilian(value);
  }

  formatPercentage(rate: string): string {

    const [integer, fraction = ''] =
      rate.split('.');

    const digits = BigInt(integer + fraction);

    const divisor =
      10n ** BigInt(fraction.length);

    const scaled = digits * 100n;

    const whole = scaled / divisor;

    const remainder = scaled % divisor;

    if (remainder === 0n) {
      return `${whole}%`;
    }

    const paddedDecimal = remainder
      .toString()
      .padStart(fraction.length, '0');

    let decimalEnd = paddedDecimal.length;

    while (
      decimalEnd > 0 &&
      paddedDecimal.charAt(decimalEnd - 1) === '0'
    ) {
      decimalEnd--;
    }

    const decimal = paddedDecimal.slice(0, decimalEnd);

    return `${whole},${decimal}%`;
  }

  fieldMessages(
    field: TransferField,
  ): readonly string[] {

    const control = this.form.controls[field];

    const serverMessages =
      this.operationError()?.getFieldMessages(field) ??
      [];

    if (!control.touched && !control.dirty) {

      return serverMessages;
    }

    const messages: string[] = [];

    if (control.hasError('required')) {

      messages.push('Campo obrigatório.');
    }

    if (control.hasError('invalidAccountNumber')) {

      messages.push(
        'Informe exatamente 10 dígitos numéricos.',
      );
    }

    if (control.hasError('invalidMoney')) {

      messages.push(
        'Informe um valor positivo com até duas casas decimais.',
      );
    }

    if (control.hasError('invalidTransferDate')) {

      messages.push('Informe uma data válida.');
    }

    if (control.hasError('transferDateInPast')) {

      messages.push(
        'A data não pode ser anterior à data atual.',
      );
    }

    if (control.hasError('feeNotApplicable')) {

      messages.push(
        'Não existe taxa aplicável para datas superiores a 50 dias.',
      );
    }

    if (
      field === 'destinationAccount' &&
      this.form.hasError('sameAccounts')
    ) {

      messages.push(
        'As contas de origem e destino devem ser diferentes.',
      );
    }

    return [
      ...new Set([
        ...messages,
        ...serverMessages,
      ]),
    ];
  }

  private validateForm(): boolean {

    this.form.controls.transferDate
      .updateValueAndValidity({
        emitEvent: false,
      });

    this.form.updateValueAndValidity({
      emitEvent: false,
    });

    this.form.markAllAsTouched();

    if (this.form.invalid) {

      this.notificationService.warning(
        'Verifique os dados da transferência.',
      );

      return false;
    }

    return true;
  }

  private buildRequest(): CreateTransferRequest {

    const value = this.form.getRawValue();

    return {
      sourceAccount: value.sourceAccount,
      destinationAccount: value.destinationAccount,

      transferAmount:
        this.moneyService.parseBrazilian(
          value.transferAmount,
        ),

      transferDate: value.transferDate,
    };
  }

  private sameRequest(
    first: CreateTransferRequest,
    second: CreateTransferRequest,
  ): boolean {

    return first.sourceAccount === second.sourceAccount &&
      first.destinationAccount === second.destinationAccount &&
      first.transferAmount === second.transferAmount &&
      first.transferDate === second.transferDate;
  }

  private isCompatibleSimulation(
    request: CreateTransferRequest,
    response: TransferFeeSimulationResponse,
  ): boolean {

    return response.transferAmount === request.transferAmount &&
      response.transferDate === request.transferDate &&
      response.scheduleDate === this.minimumDate;
  }

  private invalidateSimulation(): void {

    this.simulationSubscription?.unsubscribe();

    this.simulationSubscription = null;

    this.simulatedRequest = null;

    this.simulation.set(null);

    this.isSimulating.set(false);
  }

  private handleSimulationError(
    error: unknown,
  ): void {

    const normalized =
      this.apiErrorService.normalize(error);

    this.simulatedRequest = null;

    this.simulation.set(null);

    this.operationError.set(normalized);

    this.notificationService.error(
      normalized.detail,
    );
  }

  private handleConfirmationError(
    error: unknown,
  ): void {

    const normalized =
      this.apiErrorService.normalize(error);

    this.operationError.set(normalized);

    this.invalidateSimulation();

    const uncertain =
      normalized.isNetworkError ||
      normalized.isServerError ||
      normalized.code === 'INVALID_RESPONSE' ||
      normalized.code === 'UNEXPECTED_ERROR';

    this.confirmationUncertain.set(uncertain);

    if (uncertain) {

      this.notificationService.warning(
        'Não foi possível confirmar o resultado. ' +
        'Consulte o extrato antes de realizar outro agendamento.',
      );

      return;
    }

    this.notificationService.error(
      normalized.detail,
    );
  }
}
