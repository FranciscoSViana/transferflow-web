import {
    TestBed,
} from '@angular/core/testing';

import {
    HttpTestingController,
    provideHttpClientTesting,
} from '@angular/common/http/testing';

import {
    provideLocationMocks,
} from '@angular/common/testing';

import {
    Router,
} from '@angular/router';

import {
    RouterTestingHarness,
} from '@angular/router/testing';

import {
    MatPaginator,
    MatPaginatorIntl,
} from '@angular/material/paginator';

import {
    By,
} from '@angular/platform-browser';

import {
    AppModule,
} from './app.module';

import {
    PaginatorIntlService,
} from './shared/material/internationalization/paginator-intl.service';

describe('AppRoutingIntegration', () => {

    let router: Router;

    let harness: RouterTestingHarness;

    let http: HttpTestingController;

    const endpoint = '/api/v1/transfers';

    const transferId =
        '550e8400-e29b-41d4-a716-446655440000';

    const transferJson = JSON.stringify({
        id: transferId,
        sourceAccount: '0000000001',
        destinationAccount: '0000000002',
        transferAmount: 1000.00,
        feeAmount: 28.00,
        totalAmount: 1028.00,
        transferDate: '2026-12-24',
        scheduleDate: '2026-12-24',
    });

    beforeEach(async () => {

        await TestBed.configureTestingModule({
            imports: [
                AppModule,
            ],

            providers: [
                provideLocationMocks(),
                provideHttpClientTesting(),
            ],

            errorOnUnknownElements: true,
            errorOnUnknownProperties: true,
        }).compileComponents();

        router = TestBed.inject(Router);

        http = TestBed.inject(
            HttpTestingController,
        );

        harness = await RouterTestingHarness.create();
    });

    afterEach(() => {

        http.verify();
    });

    function getPage(): HTMLElement {

        const element = harness.routeNativeElement;

        if (!element) {

            throw new Error('Página não renderizada.');
        }

        return element;
    }

    async function navigateToStatement(
        response: string = '[]',
    ): Promise<void> {

        await harness.navigateByUrl(
            '/transfers/statement',
        );

        const request = http.expectOne(endpoint);

        expect(request.request.method).toBe('GET');

        request.flush(response);

        harness.detectChanges();
    }

    async function navigateToDetails(
        id: string,
        response: string,
    ): Promise<void> {

        await harness.navigateByUrl(
            `/transfers/${id}/details`,
        );

        const request = http.expectOne(
            `${endpoint}/${id}`,
        );

        expect(request.request.method).toBe('GET');

        request.flush(response);

        harness.detectChanges();
    }

    it('deve redirecionar a raiz para o agendamento', async () => {

        await harness.navigateByUrl('/');

        expect(router.url)
            .toBe('/transfers/schedule');

        expect(
            getPage().querySelector(
                'app-transfer-schedule',
            ),
        ).not.toBeNull();
    });

    it('deve redirecionar a rota de transferências', async () => {

        await harness.navigateByUrl('/transfers');

        expect(router.url)
            .toBe('/transfers/schedule');
    });

    it('deve acessar a página de agendamento', async () => {

        await harness.navigateByUrl(
            '/transfers/schedule',
        );

        expect(
            getPage().querySelector(
                'app-transfer-schedule',
            ),
        ).not.toBeNull();
    });

    it('deve acessar a página de extrato', async () => {

        await navigateToStatement();

        expect(
            getPage().querySelector(
                'app-transfer-statement',
            ),
        ).not.toBeNull();
    });

    it('deve acessar os detalhes da transferência', async () => {

        await navigateToDetails(
            transferId,
            transferJson,
        );

        expect(router.url)
            .toBe(`/transfers/${transferId}/details`);

        expect(
            getPage().querySelector(
                'app-transfer-details',
            ),
        ).not.toBeNull();
    });

    it('deve apresentar a página não encontrada', async () => {

        await harness.navigateByUrl('/not-found');

        expect(
            getPage().querySelector('app-not-found'),
        ).not.toBeNull();
    });

    it('deve redirecionar uma rota desconhecida', async () => {

        await harness.navigateByUrl(
            '/rota-inexistente',
        );

        expect(router.url).toBe('/not-found');

        expect(
            getPage().querySelector('app-not-found'),
        ).not.toBeNull();
    });

    it('deve preservar o layout durante a navegação', async () => {

        await harness.navigateByUrl(
            '/transfers/schedule',
        );

        expect(
            getPage().querySelector('app-header'),
        ).not.toBeNull();

        await navigateToStatement();

        expect(
            getPage().querySelector('app-header'),
        ).not.toBeNull();

        expect(
            getPage().querySelector('app-footer'),
        ).not.toBeNull();
    });

    it('deve navegar do extrato para o agendamento', async () => {

        await navigateToStatement();

        await harness.navigateByUrl(
            '/transfers/schedule',
        );

        expect(router.url)
            .toBe('/transfers/schedule');

        expect(
            getPage().querySelector(
                'app-transfer-schedule',
            ),
        ).not.toBeNull();
    });

    it('deve integrar o extrato com o serviço HTTP', async () => {

        await navigateToStatement(
            `[${transferJson}]`,
        );

        const text = getPage().textContent ?? '';

        expect(text).toContain('0000000001');

        expect(text).toContain('R$ 1.028,00');
    });

    it('deve navegar do extrato para os detalhes e retornar', async () => {

        await navigateToStatement(
            `[${transferJson}]`,
        );

        await navigateToDetails(
            transferId,
            transferJson,
        );

        expect(getPage().textContent)
            .toContain('R$ 1.028,00');

        await navigateToStatement(
            `[${transferJson}]`,
        );

        expect(router.url)
            .toBe('/transfers/statement');
    });

    it('deve disponibilizar o paginador em português', async () => {

        await navigateToStatement(
            `[${transferJson}]`,
        );

        expect(router.url)
            .toBe('/transfers/statement');

        const routeDebugElement =
            harness.routeDebugElement;

        if (!routeDebugElement) {

            throw new Error(
                'Rota de extrato não renderizada.',
            );
        }

        const paginatorDebugElement =
            routeDebugElement.query(
                By.directive(MatPaginator),
            );

        if (!paginatorDebugElement) {

            throw new Error(
                'Paginador do extrato não renderizado.',
            );
        }

        const paginator =
            paginatorDebugElement.injector.get(
                MatPaginator,
            );

        const paginatorIntl =
            paginatorDebugElement.injector.get(
                MatPaginatorIntl,
            );

        const paginatorIntlService =
            paginatorDebugElement.injector.get(
                PaginatorIntlService,
            );

        expect(paginator)
            .toBeInstanceOf(MatPaginator);

        expect(paginatorIntl)
            .toBeInstanceOf(PaginatorIntlService);

        expect(paginatorIntl)
            .toBe(paginatorIntlService);

        expect(paginatorIntl.itemsPerPageLabel)
            .toBe('Itens por página:');

        expect(paginatorIntl.nextPageLabel)
            .toBe('Próxima página');

        expect(paginatorIntl.previousPageLabel)
            .toBe('Página anterior');

        expect(paginatorIntl.firstPageLabel)
            .toBe('Primeira página');

        expect(paginatorIntl.lastPageLabel)
            .toBe('Última página');

        expect(
            paginatorIntl.getRangeLabel(
                0,
                10,
                1,
            ),
        ).toBe('1 – 1 de 1');

        expect(paginator.length)
            .toBe(1);

        expect(paginator.pageSize)
            .toBe(10);

        const paginatorElement =
            paginatorDebugElement.nativeElement as HTMLElement;

        const paginatorText =
            paginatorElement.textContent ?? '';

        expect(paginatorText)
            .toContain('Itens por página:');

        expect(paginatorText)
            .toContain('1 – 1 de 1');

        expect(paginatorText)
            .not.toContain('Items per page:');
    });
});
