import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideLocationMocks } from '@angular/common/testing';

import { AppModule } from './app.module';

describe('AppRoutingIntegration', () => {

    let router: Router;
    let harness: RouterTestingHarness;

    beforeEach(async () => {

        await TestBed.configureTestingModule({
            imports: [AppModule],
            providers: [
                provideLocationMocks(),
            ],
            errorOnUnknownElements: true,
            errorOnUnknownProperties: true,
        }).compileComponents();

        router = TestBed.inject(Router);

        harness = await RouterTestingHarness.create();
    });

    function getPage(): HTMLElement {

        const element = harness.routeNativeElement;

        if (!element) {
            throw new Error('Página não renderizada.');
        }

        return element;
    }

    it('deve redirecionar a raiz para o agendamento', async () => {

        await harness.navigateByUrl('/');

        expect(router.url).toBe('/transfers/schedule');

        expect(
            getPage().querySelector('app-transfer-schedule'),
        ).not.toBeNull();
    });

    it('deve redirecionar a rota de transferências', async () => {

        await harness.navigateByUrl('/transfers');

        expect(router.url).toBe('/transfers/schedule');
    });

    it('deve acessar a página de agendamento', async () => {

        await harness.navigateByUrl('/transfers/schedule');

        expect(
            getPage().querySelector('app-transfer-schedule'),
        ).not.toBeNull();
    });

    it('deve acessar a página de extrato', async () => {

        await harness.navigateByUrl('/transfers/statement');

        expect(
            getPage().querySelector('app-transfer-statement'),
        ).not.toBeNull();
    });

    it('deve acessar os detalhes da transferência', async () => {

        const id = '550e8400-e29b-41d4-a716-446655440000';

        await harness.navigateByUrl(
            `/transfers/${id}/details`,
        );

        expect(router.url).toBe(
            `/transfers/${id}/details`,
        );

        expect(
            getPage().querySelector('app-transfer-details'),
        ).not.toBeNull();
    });

    it('deve apresentar a página não encontrada', async () => {

        await harness.navigateByUrl('/not-found');

        expect(
            getPage().querySelector('app-not-found'),
        ).not.toBeNull();
    });

    it('deve redirecionar uma rota desconhecida', async () => {

        await harness.navigateByUrl('/rota-inexistente');

        expect(router.url).toBe('/not-found');

        expect(
            getPage().querySelector('app-not-found'),
        ).not.toBeNull();
    });

    it('deve preservar o layout durante a navegação', async () => {

        await harness.navigateByUrl('/transfers/schedule');

        expect(
            getPage().querySelector('app-header'),
        ).not.toBeNull();

        await harness.navigateByUrl('/transfers/statement');

        expect(
            getPage().querySelector('app-header'),
        ).not.toBeNull();

        expect(
            getPage().querySelector('app-footer'),
        ).not.toBeNull();
    });

    it('deve navegar do extrato para o agendamento', async () => {

        await harness.navigateByUrl('/transfers/statement');

        await harness.navigateByUrl('/transfers/schedule');

        expect(router.url).toBe('/transfers/schedule');

        expect(
            getPage().querySelector('app-transfer-schedule'),
        ).not.toBeNull();
    });
});
