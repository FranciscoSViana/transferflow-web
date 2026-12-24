import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';

import {
  takeUntilDestroyed,
} from '@angular/core/rxjs-interop';

import {
  ActivatedRoute,
} from '@angular/router';

import {
  catchError,
  distinctUntilChanged,
  EMPTY,
  finalize,
  map,
  startWith,
  Subject,
  switchMap,
  tap,
} from 'rxjs';

import {
  TransferService,
} from '../../services/transfer.service';

import {
  TransferResponse,
} from '../../models/transfer.response';

import {
  MoneyService,
} from '../../../../shared/services/money.service';

import {
  DateService,
} from '../../../../shared/services/date.service';

import {
  ApiErrorService,
} from '../../../../core/services/api-error.service';

import {
  ApiErrorModel,
} from '../../../../core/models/api-error.model';

@Component({
  selector: 'app-transfer-details',
  standalone: false,
  templateUrl: './transfer-details.component.html',
  styleUrl: './transfer-details.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferDetailsComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);

  private readonly transferService = inject(TransferService);

  private readonly moneyService = inject(MoneyService);

  private readonly dateService = inject(DateService);

  private readonly apiErrorService = inject(ApiErrorService);

  private readonly destroyRef = inject(DestroyRef);

  private readonly reload = new Subject<void>();

  private readonly uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  readonly transfer = signal<TransferResponse | null>(null);

  readonly operationError = signal<ApiErrorModel | null>(null);

  readonly isLoading = signal(false);

  readonly transferId = signal('');

  ngOnInit(): void {

    this.route.paramMap
      .pipe(

        map(params => params.get('id') ?? ''),

        distinctUntilChanged(),

        switchMap((id: string) => {

          this.transferId.set(id);

          return this.reload.pipe(

            startWith(undefined),

            switchMap(() => {

              this.transfer.set(null);

              this.operationError.set(null);

              if (!this.uuidPattern.test(id)) {

                this.isLoading.set(false);

                this.operationError.set(
                  new ApiErrorModel(
                    400,
                    'INVALID_PARAMETER',
                    'Identificador inválido',
                    'O identificador do agendamento é inválido.',
                  ),
                );

                return EMPTY;
              }

              this.isLoading.set(true);

              return this.transferService.findById(id)
                .pipe(

                  tap((transfer: TransferResponse) => {

                    if (
                      transfer.id.toLowerCase() !==
                      id.toLowerCase()
                    ) {

                      throw this.apiErrorService
                        .invalidResponse();
                    }

                    this.transfer.set(transfer);
                  }),

                  catchError((error: unknown) => {

                    this.operationError.set(
                      this.apiErrorService
                        .normalize(error),
                    );

                    return EMPTY;
                  }),

                  finalize(() => {

                    this.isLoading.set(false);
                  }),
                );
            }),
          );
        }),

        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  reloadTransfer(): void {

    if (this.isLoading()) {

      return;
    }

    this.reload.next();
  }

  canRetry(): boolean {

    const error = this.operationError();

    return error !== null &&
      error.status !== 400 &&
      error.status !== 404;
  }

  formatMoney(value: string): string {

    return this.moneyService.formatCurrency(value);
  }

  formatDate(value: string): string {

    return this.dateService.formatBrazilian(value);
  }
}
