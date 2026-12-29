import { CommonModule } from '@angular/common';

import {
    ComponentFixture,
    TestBed,
} from '@angular/core/testing';

import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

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
    LoadingComponent,
} from '../../../../shared/components/loading/loading.component';

import {
    EmptyStateComponent,
} from '../../../../shared/components/empty-state/empty-state.component';

import {
    ErrorStateComponent,
} from '../../../../shared/components/error-state/error-state.component';

describe('TransferStatementComponent - apresentação mobile', () => {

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
        transferDate: '2027-01-03',
        scheduleDate: '2026-12-23',
    };

    const thirdTransfer: TransferResponse = {
        id: '550e8400-e29b-41d4-a716-446655440003',
        sourceAccount: '0000000005',
        destinationAccount: '0000000006',
        transferAmount: '100.00',
        feeAmount: '8.20',
        totalAmount: '108.20',
        transferDate: '2027-01-13',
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

    async function render(): Promise<void> {

        fixture.detectChanges();

        await fixture.whenStable();

        fixture.detectChanges();
    }

    function root(): HTMLElement {

        return fixture.nativeElement as HTMLElement;
    }

    function cards(): HTMLElement[] {

        return Array.from(
            root().querySelectorAll<HTMLElement>(
                '.mobile-transfer-card',
            ),
        );
    }

    function cardIds(): string[] {

        return cards().map(
            (card: HTMLElement): string =>
                card.getAttribute('data-transfer-id') ?? '',
        );
    }

    function cardText(card: HTMLElement): string {

        return (card.textContent ?? '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function findCard(id: string): HTMLElement {

        const card = cards().find(
            (element: HTMLElement): boolean =>
                element.getAttribute('data-transfer-id') === id,
        );

        if (!card) {

            throw new Error(
                `Card não encontrado: ${id}`,
            );
        }

        return card;
    }

    function findSelect(id: string): HTMLSelectElement {

        const select =
            root().querySelector<HTMLSelectElement>(
                `#${id}`,
            );

        if (!select) {

            throw new Error(
                `Controle de ordenação não encontrado: ${id}`,
            );
        }

        return select;
    }

    async function changeSelect(
        id: string,
        value: string,
    ): Promise<void> {

        const select = findSelect(id);

        select.value = value;

        select.dispatchEvent(
            new Event('change', {
                bubbles: true,
            }),
        );

        await render();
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
                provideRouter([]),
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

    it('deve renderizar os três cards do extrato', async () => {

        await render();

        expect(cards()).toHaveLength(3);
    });

    it('deve preservar a tabela desktop', async () => {

        await render();

        expect(
            root().querySelector('.table-container table'),
        ).not.toBeNull();

        const tableContainer =
            root().querySelector('.table-container');

        expect(
            tableContainer?.getAttribute('role'),
        ).toBe('region');

        expect(
            tableContainer?.getAttribute('tabindex'),
        ).toBe('0');

        expect(
            tableContainer?.getAttribute('aria-label'),
        ).toBeTruthy();
    });

    it('deve identificar individualmente cada card', async () => {

        await render();

        expect(cardIds()).toEqual([
            firstTransfer.id,
            secondTransfer.id,
            thirdTransfer.id,
        ]);
    });

    it('deve preservar os zeros das contas bancárias', async () => {

        await render();

        const text = cardText(
            findCard(firstTransfer.id),
        );

        expect(text).toContain('0000000001');

        expect(text).toContain('0000000002');
    });

    it('deve apresentar o valor da transferência', async () => {

        await render();

        const card = findCard(firstTransfer.id);

        expect(
            card.querySelector('.mobile-transfer-amount')
                ?.textContent,
        ).toContain('1.000,00');
    });

    it('deve apresentar a taxa financeira', async () => {

        await render();

        const card = findCard(firstTransfer.id);

        expect(
            card.querySelector('.mobile-financial-summary')
                ?.textContent,
        ).toContain('28,00');
    });

    it('deve apresentar o total agendado', async () => {

        await render();

        const card = findCard(firstTransfer.id);

        expect(
            card.querySelector('.mobile-total')
                ?.textContent,
        ).toContain('1.028,00');
    });

    it('deve apresentar as datas no formato brasileiro', async () => {

        await render();

        const text = cardText(
            findCard(secondTransfer.id),
        );

        expect(text).toContain('03/01/2027');

        expect(text).toContain('23/12/2026');
    });

    it('deve disponibilizar o link de detalhes', async () => {

        await render();

        const card = findCard(firstTransfer.id);

        const link =
            card.querySelector<HTMLAnchorElement>(
                '.mobile-details-link',
            );

        expect(link).not.toBeNull();

        expect(
            link?.getAttribute('href'),
        ).toBe(
            `/transfers/${firstTransfer.id}/details`,
        );
    });

    it('deve identificar o link de detalhes para acessibilidade', async () => {

        await render();

        const card = findCard(firstTransfer.id);

        const link = card.querySelector(
            '.mobile-details-link',
        );

        expect(
            link?.getAttribute('aria-label'),
        ).toBe(
            `Ver detalhes do agendamento ${firstTransfer.id}`,
        );
    });

    it('deve disponibilizar os controles de ordenação', async () => {

        await render();

        expect(
            findSelect('mobile-sort-field'),
        ).toBeTruthy();

        expect(
            findSelect('mobile-sort-direction'),
        ).toBeTruthy();
    });

    it('deve disponibilizar sete campos de ordenação', async () => {

        await render();

        const select = findSelect(
            'mobile-sort-field',
        );

        expect(
            Array.from(select.options).map(
                (option: HTMLOptionElement): string =>
                    option.value,
            ),
        ).toEqual([
            'scheduleDate',
            'transferDate',
            'transferAmount',
            'feeAmount',
            'totalAmount',
            'sourceAccount',
            'destinationAccount',
        ]);
    });

    it('deve ordenar os cards por valor crescente', async () => {

        await render();

        await changeSelect(
            'mobile-sort-field',
            'transferAmount',
        );

        await changeSelect(
            'mobile-sort-direction',
            'asc',
        );

        expect(cardIds()).toEqual([
            thirdTransfer.id,
            firstTransfer.id,
            secondTransfer.id,
        ]);
    });

    it('deve ordenar os cards por valor decrescente', async () => {

        await render();

        await changeSelect(
            'mobile-sort-field',
            'transferAmount',
        );

        await changeSelect(
            'mobile-sort-direction',
            'desc',
        );

        expect(cardIds()).toEqual([
            secondTransfer.id,
            firstTransfer.id,
            thirdTransfer.id,
        ]);
    });

    it('deve ordenar os cards pela data da transferência', async () => {

        await render();

        await changeSelect(
            'mobile-sort-field',
            'transferDate',
        );

        await changeSelect(
            'mobile-sort-direction',
            'desc',
        );

        expect(cardIds()).toEqual([
            thirdTransfer.id,
            secondTransfer.id,
            firstTransfer.id,
        ]);
    });

    it('deve restaurar a ordem original dos registros', async () => {

        await render();

        await changeSelect(
            'mobile-sort-field',
            'transferAmount',
        );

        await changeSelect(
            'mobile-sort-direction',
            'asc',
        );

        await changeSelect(
            'mobile-sort-direction',
            '',
        );

        expect(cardIds()).toEqual([
            firstTransfer.id,
            secondTransfer.id,
            thirdTransfer.id,
        ]);
    });

    it('deve compartilhar a ordenação com a tabela desktop', async () => {

        await render();

        await changeSelect(
            'mobile-sort-field',
            'feeAmount',
        );

        await changeSelect(
            'mobile-sort-direction',
            'asc',
        );

        expect(component.sort().active)
            .toBe('feeAmount');

        expect(component.sort().direction)
            .toBe('asc');

        expect(cardIds()).toEqual(
            component.paginatedTransfers().map(
                (transfer: TransferResponse): string =>
                    transfer.id,
            ),
        );
    });

    it('deve filtrar os cards pela conta de origem', async () => {

        await render();

        component.updateSearch('0000000003');

        await render();

        expect(cardIds()).toEqual([
            secondTransfer.id,
        ]);
    });

    it('deve filtrar os cards pelo identificador', async () => {

        await render();

        component.updateSearch(thirdTransfer.id);

        await render();

        expect(cardIds()).toEqual([
            thirdTransfer.id,
        ]);
    });

    it('deve restaurar os cards ao limpar a pesquisa', async () => {

        await render();

        component.updateSearch('0000000003');

        await render();

        component.clearSearch();

        await render();

        expect(cards()).toHaveLength(3);
    });

    it('não deve renderizar cards quando a pesquisa não possui resultados', async () => {

        await render();

        component.updateSearch('9999999999');

        await render();

        expect(cards()).toHaveLength(0);

        expect(
            root().textContent,
        ).toContain('Nenhum resultado encontrado');
    });

    it('deve utilizar a paginação compartilhada', async () => {

        const additionalTransfers: TransferResponse[] =
            Array.from(
                { length: 9 },
                (_, index: number): TransferResponse => ({
                    ...firstTransfer,
                    id:
                        `550e8400-e29b-41d4-a716-44665544${String(index + 10).padStart(4, '0')}`,
                }),
            );

        transferService.findAll.mockReturnValue(
            of([
                ...transfers,
                ...additionalTransfers,
            ]),
        );

        await render();

        component.updatePage({
            pageIndex: 0,
            pageSize: 5,
            length: 12,
        });

        await render();

        expect(cards()).toHaveLength(5);

        const firstPageIds = cardIds();

        component.updatePage({
            pageIndex: 1,
            pageSize: 5,
            length: 12,
        });

        await render();

        expect(cards()).toHaveLength(5);

        expect(
            cardIds().some(
                (id: string): boolean =>
                    firstPageIds.includes(id),
            ),
        ).toBe(false);
    });

    it('deve apresentar somente os registros da última página', async () => {

        const additionalTransfers: TransferResponse[] =
            Array.from(
                { length: 9 },
                (_, index: number): TransferResponse => ({
                    ...firstTransfer,
                    id:
                        `550e8400-e29b-41d4-a716-44665544${String(index + 10).padStart(4, '0')}`,
                }),
            );

        transferService.findAll.mockReturnValue(
            of([
                ...transfers,
                ...additionalTransfers,
            ]),
        );

        await render();

        component.updatePage({
            pageIndex: 2,
            pageSize: 5,
            length: 12,
        });

        await render();

        expect(cards()).toHaveLength(2);
    });

    it('não deve apresentar cards quando o extrato está vazio', async () => {

        transferService.findAll.mockReturnValue(
            of([]),
        );

        await render();

        expect(cards()).toHaveLength(0);

        expect(
            root().textContent,
        ).toContain('Nenhum agendamento encontrado');
    });

    it('não deve apresentar cards durante o carregamento', async () => {

        const response =
            new Subject<readonly TransferResponse[]>();

        transferService.findAll.mockReturnValue(
            response.asObservable(),
        );

        try {

            fixture.detectChanges();

            expect(component.isLoading()).toBe(true);

            expect(cards()).toHaveLength(0);

        } finally {

            response.complete();
        }
    });

    it('não deve apresentar cards quando a consulta falha', async () => {

        transferService.findAll.mockReturnValue(
            throwError(
                () => new Error('Falha na consulta'),
            ),
        );

        await render();

        expect(cards()).toHaveLength(0);

        expect(
            root().querySelector('app-error-state'),
        ).not.toBeNull();
    });

    it('não deve realizar novas consultas ao ordenar ou pesquisar', async () => {

        await render();

        await changeSelect(
            'mobile-sort-field',
            'transferAmount',
        );

        await changeSelect(
            'mobile-sort-direction',
            'asc',
        );

        component.updateSearch('0000000001');

        await render();

        component.clearSearch();

        await render();

        expect(
            transferService.findAll,
        ).toHaveBeenCalledTimes(1);
    });

});
