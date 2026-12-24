import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';

import {
  takeUntilDestroyed,
} from '@angular/core/rxjs-interop';

import {
  PageEvent,
} from '@angular/material/paginator';

import {
  Sort,
} from '@angular/material/sort';

import {
  finalize,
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

interface StatementSummary {

  readonly count: number;

  readonly transferAmount: string;

  readonly feeAmount: string;

  readonly totalAmount: string;
}

@Component({
  selector: 'app-transfer-statement',
  standalone: false,
  templateUrl: './transfer-statement.component.html',
  styleUrl: './transfer-statement.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferStatementComponent implements OnInit {

  private readonly transferService = inject(TransferService);

  private readonly moneyService = inject(MoneyService);

  private readonly dateService = inject(DateService);

  private readonly apiErrorService = inject(ApiErrorService);

  private readonly destroyRef = inject(DestroyRef);

  readonly transfers = signal<readonly TransferResponse[]>([]);

  readonly isLoading = signal(false);

  readonly operationError = signal<ApiErrorModel | null>(null);

  readonly searchTerm = signal('');

  readonly pageIndex = signal(0);

  readonly pageSize = signal(10);

  readonly sort = signal<Sort>({
    active: 'scheduleDate',
    direction: 'desc',
  });

  readonly displayedColumns: string[] = [
    'sourceAccount',
    'destinationAccount',
    'transferAmount',
    'feeAmount',
    'totalAmount',
    'transferDate',
    'scheduleDate',
    'actions',
  ];

  readonly pageSizeOptions: number[] = [
    5,
    10,
    25,
    50,
  ];

  readonly summary = computed<StatementSummary>(() => {

    let transferAmount = 0n;
    let feeAmount = 0n;
    let totalAmount = 0n;

    const transfers = this.transfers();

    for (const transfer of transfers) {

      transferAmount += this.moneyService.toMinorUnits(
        transfer.transferAmount,
      );

      feeAmount += this.moneyService.toMinorUnits(
        transfer.feeAmount,
      );

      totalAmount += this.moneyService.toMinorUnits(
        transfer.totalAmount,
      );
    }

    return {
      count: transfers.length,
      transferAmount:
        this.moneyService.fromMinorUnits(transferAmount),
      feeAmount:
        this.moneyService.fromMinorUnits(feeAmount),
      totalAmount:
        this.moneyService.fromMinorUnits(totalAmount),
    };
  });

  readonly filteredTransfers = computed(() => {

    const search = this.searchTerm()
      .trim()
      .toLowerCase();

    if (!search) {

      return this.transfers();
    }

    return this.transfers().filter(
      (transfer: TransferResponse) =>

        transfer.id.toLowerCase().includes(search) ||

        transfer.sourceAccount.includes(search) ||

        transfer.destinationAccount.includes(search),
    );
  });

  readonly sortedTransfers = computed(() => {

    const transfers = [...this.filteredTransfers()];

    const sort = this.sort();

    if (!sort.direction) {

      return transfers;
    }

    const direction = sort.direction === 'asc'
      ? 1
      : -1;

    return transfers.sort((first, second) => {

      const comparison = this.compareTransfers(
        first,
        second,
        sort.active,
      );

      if (comparison === 0) {

        return first.id.localeCompare(second.id);
      }

      return comparison * direction;
    });
  });

  readonly paginatedTransfers = computed(() => {

    const start = this.pageIndex() * this.pageSize();

    return this.sortedTransfers().slice(
      start,
      start + this.pageSize(),
    );
  });

  ngOnInit(): void {

    this.loadTransfers();
  }

  loadTransfers(): void {

    if (this.isLoading()) {

      return;
    }

    this.isLoading.set(true);

    this.operationError.set(null);

    this.transfers.set([]);

    this.pageIndex.set(0);

    this.transferService.findAll()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {

          this.isLoading.set(false);
        }),
      )
      .subscribe({

        next: (transfers: readonly TransferResponse[]) => {

          this.transfers.set([...transfers]);
        },

        error: (error: unknown) => {

          this.operationError.set(
            this.apiErrorService.normalize(error),
          );
        },
      });
  }

  updateSearch(value: string): void {

    this.searchTerm.set(value);

    this.pageIndex.set(0);
  }

  clearSearch(): void {

    this.updateSearch('');
  }

  updateSort(sort: Sort): void {

    this.sort.set(sort);

    this.pageIndex.set(0);
  }

  updatePage(event: PageEvent): void {

    this.pageIndex.set(event.pageIndex);

    this.pageSize.set(event.pageSize);
  }

  formatMoney(value: string): string {

    return this.moneyService.formatCurrency(value);
  }

  formatDate(value: string): string {

    return this.dateService.formatBrazilian(value);
  }

  private compareTransfers(
    first: TransferResponse,
    second: TransferResponse,
    field: string,
  ): number {

    switch (field) {

      case 'sourceAccount':

        return first.sourceAccount.localeCompare(
          second.sourceAccount,
        );

      case 'destinationAccount':

        return first.destinationAccount.localeCompare(
          second.destinationAccount,
        );

      case 'transferAmount':

        return this.moneyService.compare(
          first.transferAmount,
          second.transferAmount,
        );

      case 'feeAmount':

        return this.moneyService.compare(
          first.feeAmount,
          second.feeAmount,
        );

      case 'totalAmount':

        return this.moneyService.compare(
          first.totalAmount,
          second.totalAmount,
        );

      case 'transferDate':

        return first.transferDate.localeCompare(
          second.transferDate,
        );

      case 'scheduleDate':

        return first.scheduleDate.localeCompare(
          second.scheduleDate,
        );

      default:

        return 0;
    }
  }
}
