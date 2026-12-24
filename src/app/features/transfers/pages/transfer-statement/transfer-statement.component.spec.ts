import {
  CommonModule,
} from '@angular/common';

import {
  provideLocationMocks,
} from '@angular/common/testing';

import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import {
  MatButtonModule,
} from '@angular/material/button';

import {
  MatFormFieldModule,
} from '@angular/material/form-field';

import {
  MatInputModule,
} from '@angular/material/input';

import {
  MatPaginatorModule,
} from '@angular/material/paginator';

import {
  MatSortModule,
} from '@angular/material/sort';

import {
  MatTableModule,
} from '@angular/material/table';

import {
  MatProgressSpinnerModule,
} from '@angular/material/progress-spinner';

import {
  provideRouter,
  RouterLink,
} from '@angular/router';

import {
  of,
  Subject,
  throwError,
} from 'rxjs';

import {
  TransferStatementComponent,
} from './transfer-statement.component';

import {
  TransferService,
} from '../../services/transfer.service';

import {
  TransferResponse,
} from '../../models/transfer.response';

import {
  ApiErrorModel,
} from '../../../../core/models/api-error.model';

import {
  LoadingComponent,
} from '../../../../shared/components/loading/loading.component';

import {
  EmptyStateComponent,
} from '../../../../shared/components/empty-state/empty-state.component';

import {
  ErrorStateComponent,
} from '../../../../shared/components/error-state/error-state.component';

describe('TransferStatementComponent', () => {

  let fixture: ComponentFixture<TransferStatementComponent>;

  let component: TransferStatementComponent;

  const firstTransfer: TransferResponse = {
    id: '550e8400-e29b-41d4-a716-446655440001',
    sourceAccount: '0000000001',
    destinationAccount: '0000000002',
    transferAmount: '1000.00',
    feeAmount: '28.00',
    totalAmount: '1028.00',
    transferDate: '2026-12-24',
    scheduleDate: '2026-12-24',
  };

  const secondTransfer: TransferResponse = {
    id: '550e8400-e29b-41d4-a716-446655440002',
    sourceAccount: '0000000003',
    destinationAccount: '0000000004',
    transferAmount: '2000.00',
    feeAmount: '12.00',
    totalAmount: '2012.00',
    transferDate: '2026-12-29',
    scheduleDate: '2026-12-23',
  };

  const thirdTransfer: TransferResponse = {
    id: '550e8400-e29b-41d4-a716-446655440003',
    sourceAccount: '0000000005',
    destinationAccount: '0000000006',
    transferAmount: '100.00',
    feeAmount: '8.20',
    totalAmount: '108.20',
    transferDate: '2027-01-10',
    scheduleDate: '2026-12-22',
  };

  const transfers: readonly TransferResponse[] = [
    firstTransfer,
    secondTransfer,
    thirdTransfer,
  ];

  const transferService = {
    findAll: vi.fn(),
  };

  async function initialize(): Promise<void> {

    fixture.detectChanges();

    await fixture.whenStable();

    fixture.detectChanges();
  }

  function pageText(): string {

    return (
      fixture.nativeElement as HTMLElement
    ).textContent ?? '';
  }

  beforeEach(async () => {

    transferService.findAll.mockReset();

    transferService.findAll.mockReturnValue(
      of(transfers),
    );

    await TestBed.configureTestingModule({
      declarations: [
        TransferStatementComponent,
        LoadingComponent,
        EmptyStateComponent,
        ErrorStateComponent,
      ],
      imports: [
        CommonModule,
        RouterLink,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatPaginatorModule,
        MatSortModule,
        MatTableModule,
        MatProgressSpinnerModule,
      ],
      providers: [
        provideRouter([
          {
            path: 'transfers/schedule',
            component: TransferStatementComponent,
          },
          {
            path: 'transfers/:id/details',
            component: TransferStatementComponent,
          },
        ]),
        provideLocationMocks(),
        {
          provide: TransferService,
          useValue: transferService,
        },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();

    fixture = TestBed.createComponent(
      TransferStatementComponent,
    );

    component = fixture.componentInstance;
  });

  it('deve criar o componente', () => {

    expect(component).toBeTruthy();
  });

  it('deve consultar o extrato na inicialização', async () => {

    await initialize();

    expect(transferService.findAll)
      .toHaveBeenCalledTimes(1);

    expect(component.transfers())
      .toHaveLength(3);
  });

  it('deve apresentar o título do extrato', async () => {

    await initialize();

    expect(pageText())
      .toContain('Extrato de agendamentos');
  });

  it('deve apresentar a ação de novo agendamento', async () => {

    await initialize();

    expect(pageText())
      .toContain('Novo agendamento');
  });

  it('deve apresentar as contas com zeros à esquerda', async () => {

    await initialize();

    expect(pageText())
      .toContain('0000000001');

    expect(pageText())
      .toContain('0000000002');
  });

  it('deve apresentar os valores formatados', async () => {

    await initialize();

    expect(pageText())
      .toContain('R$ 1.000,00');

    expect(pageText())
      .toContain('R$ 28,00');

    expect(pageText())
      .toContain('R$ 1.028,00');
  });

  it('deve apresentar as datas no padrão brasileiro', async () => {

    await initialize();

    expect(pageText())
      .toContain('24/12/2026');
  });

  it('deve apresentar links para os detalhes', async () => {

    await initialize();

    const element = fixture.nativeElement as HTMLElement;

    const link = element.querySelector(
      `a[href="/transfers/${firstTransfer.id}/details"]`,
    );

    expect(link).not.toBeNull();
  });

  it('deve calcular o resumo financeiro', async () => {

    await initialize();

    expect(component.summary()).toEqual({
      count: 3,
      transferAmount: '3100.00',
      feeAmount: '48.20',
      totalAmount: '3148.20',
    });
  });

  it('deve preservar a precisão em somatórios elevados', async () => {

    const largeTransfer: TransferResponse = {
      ...firstTransfer,
      transferAmount: '99999999999999999.99',
      feeAmount: '0.01',
      totalAmount: '100000000000000000.00',
    };

    transferService.findAll.mockReturnValue(
      of([
        largeTransfer,
        {
          ...largeTransfer,
          id: secondTransfer.id,
        },
      ]),
    );

    await initialize();

    expect(component.summary()).toEqual({
      count: 2,
      transferAmount: '199999999999999999.98',
      feeAmount: '0.02',
      totalAmount: '200000000000000000.00',
    });
  });

  it('deve apresentar estado vazio', async () => {

    transferService.findAll.mockReturnValue(
      of([]),
    );

    await initialize();

    expect(component.transfers()).toEqual([]);

    expect(pageText())
      .toContain('Nenhum agendamento encontrado');
  });

  it('deve apresentar resumo zerado quando não houver registros', async () => {

    transferService.findAll.mockReturnValue(
      of([]),
    );

    await initialize();

    expect(component.summary()).toEqual({
      count: 0,
      transferAmount: '0.00',
      feeAmount: '0.00',
      totalAmount: '0.00',
    });
  });

  it('deve controlar o carregamento', () => {

    const response = new Subject<
      readonly TransferResponse[]
    >();

    transferService.findAll.mockReturnValue(response);

    fixture.detectChanges();

    expect(component.isLoading()).toBe(true);

    response.next(transfers);

    response.complete();

    expect(component.isLoading()).toBe(false);

    expect(component.transfers())
      .toHaveLength(3);
  });

  it('deve impedir consultas simultâneas', () => {

    const response = new Subject<
      readonly TransferResponse[]
    >();

    transferService.findAll.mockReturnValue(response);

    fixture.detectChanges();

    component.loadTransfers();

    component.loadTransfers();

    expect(transferService.findAll)
      .toHaveBeenCalledTimes(1);

    response.complete();
  });

  it('deve atualizar o extrato', async () => {

    await initialize();

    transferService.findAll.mockReturnValue(
      of([secondTransfer]),
    );

    component.loadTransfers();

    expect(transferService.findAll)
      .toHaveBeenCalledTimes(2);

    expect(component.transfers())
      .toEqual([secondTransfer]);
  });

  it('deve tratar falha de comunicação', async () => {

    const error = new ApiErrorModel(
      0,
      'NETWORK_ERROR',
      'Falha de comunicação',
      'Servidor indisponível.',
    );

    transferService.findAll.mockReturnValue(
      throwError(() => error),
    );

    await initialize();

    expect(component.operationError())
      .toBe(error);

    expect(component.isLoading()).toBe(false);

    expect(pageText())
      .toContain('Falha de comunicação');
  });

  it('deve tratar erro inesperado', async () => {

    transferService.findAll.mockReturnValue(
      throwError(
        () => new Error('Erro interno'),
      ),
    );

    await initialize();

    expect(component.operationError()?.code)
      .toBe('UNEXPECTED_ERROR');
  });

  it('deve permitir recuperação após erro', async () => {

    transferService.findAll.mockReturnValue(
      throwError(
        () => new Error('Falha temporária'),
      ),
    );

    await initialize();

    transferService.findAll.mockReturnValue(
      of(transfers),
    );

    component.loadTransfers();

    expect(component.operationError()).toBeNull();

    expect(component.transfers())
      .toHaveLength(3);
  });

  it.each([
    '0000000001',
    '0000000002',
    '550e8400-e29b-41d4-a716-446655440001',
    '550E8400-E29B-41D4-A716-446655440001',
    ' 0000000001 ',
  ])(
    'deve pesquisar pelo termo %s',
    async (search: string) => {

      await initialize();

      component.updateSearch(search);

      expect(component.filteredTransfers())
        .toEqual([firstTransfer]);
    },
  );

  it('deve pesquisar por conta parcial', async () => {

    await initialize();

    component.updateSearch('000000');

    expect(component.filteredTransfers())
      .toHaveLength(3);
  });

  it('deve apresentar pesquisa sem resultados', async () => {

    await initialize();

    component.updateSearch('9999999999');

    fixture.detectChanges();

    expect(component.filteredTransfers())
      .toEqual([]);

    expect(pageText())
      .toContain('Nenhum resultado encontrado');
  });

  it('deve limpar a pesquisa', async () => {

    await initialize();

    component.updateSearch('0000000001');

    component.clearSearch();

    expect(component.searchTerm()).toBe('');

    expect(component.filteredTransfers())
      .toHaveLength(3);
  });

  it('deve preservar o resumo global durante a pesquisa', async () => {

    await initialize();

    component.updateSearch('0000000001');

    expect(component.filteredTransfers())
      .toHaveLength(1);

    expect(component.summary().count).toBe(3);

    expect(component.summary().totalAmount)
      .toBe('3148.20');
  });

  it('deve ordenar inicialmente pela data de agendamento', async () => {

    await initialize();

    expect(component.sortedTransfers()).toEqual([
      firstTransfer,
      secondTransfer,
      thirdTransfer,
    ]);
  });

  it.each([
    [
      'sourceAccount',
      [
        firstTransfer,
        secondTransfer,
        thirdTransfer,
      ],
    ],
    [
      'destinationAccount',
      [
        firstTransfer,
        secondTransfer,
        thirdTransfer,
      ],
    ],
    [
      'transferAmount',
      [
        thirdTransfer,
        firstTransfer,
        secondTransfer,
      ],
    ],
    [
      'feeAmount',
      [
        thirdTransfer,
        secondTransfer,
        firstTransfer,
      ],
    ],
    [
      'totalAmount',
      [
        thirdTransfer,
        firstTransfer,
        secondTransfer,
      ],
    ],
    [
      'transferDate',
      [
        firstTransfer,
        secondTransfer,
        thirdTransfer,
      ],
    ],
    [
      'scheduleDate',
      [
        thirdTransfer,
        secondTransfer,
        firstTransfer,
      ],
    ],
  ] as const)(
    'deve ordenar %s de forma crescente',
    async (
      field: string,
      expected: readonly TransferResponse[],
    ) => {

      await initialize();

      component.updateSort({
        active: field,
        direction: 'asc',
      });

      expect(component.sortedTransfers())
        .toEqual(expected);
    },
  );

  it('deve ordenar valores de forma decrescente', async () => {

    await initialize();

    component.updateSort({
      active: 'transferAmount',
      direction: 'desc',
    });

    expect(component.sortedTransfers()).toEqual([
      secondTransfer,
      firstTransfer,
      thirdTransfer,
    ]);
  });

  it('deve preservar a ordem original ao remover ordenação', async () => {

    await initialize();

    component.updateSort({
      active: 'transferAmount',
      direction: '',
    });

    expect(component.sortedTransfers())
      .toEqual(transfers);
  });

  it('deve preservar a precisão na ordenação monetária', async () => {

    const smaller: TransferResponse = {
      ...firstTransfer,
      transferAmount: '99999999999999999.98',
    };

    const larger: TransferResponse = {
      ...secondTransfer,
      transferAmount: '99999999999999999.99',
    };

    transferService.findAll.mockReturnValue(
      of([larger, smaller]),
    );

    await initialize();

    component.updateSort({
      active: 'transferAmount',
      direction: 'asc',
    });

    expect(component.sortedTransfers()).toEqual([
      smaller,
      larger,
    ]);
  });

  it('deve desempatar a ordenação pelo identificador', async () => {

    const sameDate: TransferResponse = {
      ...secondTransfer,
      scheduleDate: firstTransfer.scheduleDate,
    };

    transferService.findAll.mockReturnValue(
      of([sameDate, firstTransfer]),
    );

    await initialize();

    expect(component.sortedTransfers()).toEqual([
      firstTransfer,
      sameDate,
    ]);
  });

  it('deve paginar os resultados', async () => {

    await initialize();

    component.updatePage({
      pageIndex: 1,
      pageSize: 1,
      length: 3,
      previousPageIndex: 0,
    });

    expect(component.paginatedTransfers())
      .toEqual([secondTransfer]);
  });

  it('deve retornar à primeira página durante a pesquisa', async () => {

    await initialize();

    component.pageIndex.set(2);

    component.updateSearch('0000000001');

    expect(component.pageIndex()).toBe(0);
  });

  it('deve retornar à primeira página durante a ordenação', async () => {

    await initialize();

    component.pageIndex.set(2);

    component.updateSort({
      active: 'transferAmount',
      direction: 'asc',
    });

    expect(component.pageIndex()).toBe(0);
  });

  it('deve retornar à primeira página durante a atualização', async () => {

    await initialize();

    component.pageIndex.set(2);

    component.loadTransfers();

    expect(component.pageIndex()).toBe(0);
  });

  it('deve formatar valores monetários', () => {

    expect(component.formatMoney('1028.00'))
      .toBe('R$ 1.028,00');
  });

  it('deve formatar datas', () => {

    expect(component.formatDate('2026-12-24'))
      .toBe('24/12/2026');
  });

  it('deve cancelar a consulta ao destruir o componente', () => {

    const response = new Subject<
      readonly TransferResponse[]
    >();

    transferService.findAll.mockReturnValue(response);

    fixture.detectChanges();

    expect(response.observed).toBe(true);

    fixture.destroy();

    expect(response.observed).toBe(false);
  });
});
