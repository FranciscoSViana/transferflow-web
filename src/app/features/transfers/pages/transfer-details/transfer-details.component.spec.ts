import { CommonModule } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import {
    ActivatedRoute,
    convertToParamMap,
    ParamMap,
    provideRouter,
    RouterLink,
} from '@angular/router';

import {
    BehaviorSubject,
    of,
    Subject,
    throwError,
} from 'rxjs';

import { TransferDetailsComponent } from './transfer-details.component';
import { TransferService } from '../../services/transfer.service';
import { TransferResponse } from '../../models/transfer.response';

import { ApiErrorModel } from '../../../../core/models/api-error.model';

import { LoadingComponent } from '../../../../shared/components/loading/loading.component';
import { ErrorStateComponent } from '../../../../shared/components/error-state/error-state.component';

describe('TransferDetailsComponent', () => {

    let fixture: ComponentFixture<TransferDetailsComponent>;
    let component: TransferDetailsComponent;
    let routeParams: BehaviorSubject<ParamMap>;

    const transferId =
        '550e8400-e29b-41d4-a716-446655440001';

    const secondId =
        '550e8400-e29b-41d4-a716-446655440002';

    const transfer: TransferResponse = {
        id: transferId,
        sourceAccount: '0000000001',
        destinationAccount: '0000000002',
        transferAmount: '1000.00',
        feeAmount: '28.00',
        totalAmount: '1028.00',
        transferDate: '2026-12-24',
        scheduleDate: '2026-12-24',
    };

    const secondTransfer: TransferResponse = {
        ...transfer,
        id: secondId,
        transferAmount: '2000.00',
        feeAmount: '12.00',
        totalAmount: '2012.00',
    };

    const transferService = {
        findById: vi.fn(),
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

        transferService.findById.mockReset();

        transferService.findById.mockReturnValue(
            of(transfer),
        );

        routeParams = new BehaviorSubject<ParamMap>(
            convertToParamMap({
                id: transferId,
            }),
        );

        await TestBed.configureTestingModule({
            declarations: [
                TransferDetailsComponent,
                LoadingComponent,
                ErrorStateComponent,
            ],
            imports: [
                CommonModule,
                RouterLink,
                MatButtonModule,
                MatDividerModule,
                MatProgressSpinnerModule,
            ],
            providers: [
                provideRouter([
                    {
                        path: 'transfers/statement',
                        component: TransferDetailsComponent,
                    },
                    {
                        path: 'transfers/schedule',
                        component: TransferDetailsComponent,
                    },
                ]),
                provideLocationMocks(),
                {
                    provide: ActivatedRoute,
                    useValue: {
                        paramMap: routeParams.asObservable(),
                    },
                },
                {
                    provide: TransferService,
                    useValue: transferService,
                },
            ],
            errorOnUnknownElements: true,
            errorOnUnknownProperties: true,
        }).compileComponents();

        fixture = TestBed.createComponent(
            TransferDetailsComponent,
        );

        component = fixture.componentInstance;
    });

    it('deve criar o componente', () => {
        expect(component).toBeTruthy();
    });

    it('deve consultar o identificador da rota', async () => {

        await initialize();

        expect(transferService.findById)
            .toHaveBeenCalledTimes(1);

        expect(transferService.findById)
            .toHaveBeenCalledWith(transferId);

        expect(component.transferId())
            .toBe(transferId);
    });

    it('deve armazenar a transferência retornada', async () => {

        await initialize();

        expect(component.transfer())
            .toEqual(transfer);
    });

    it('deve apresentar o título da página', async () => {

        await initialize();

        expect(pageText())
            .toContain('Detalhes da transferência');
    });

    it('deve apresentar o identificador', async () => {

        await initialize();

        expect(pageText()).toContain(transferId);
    });

    it('deve apresentar as contas com zeros à esquerda', async () => {

        await initialize();

        expect(pageText()).toContain('0000000001');
        expect(pageText()).toContain('0000000002');
    });

    it('deve apresentar os valores financeiros persistidos', async () => {

        await initialize();

        expect(pageText()).toContain('R$ 1.000,00');
        expect(pageText()).toContain('R$ 28,00');
        expect(pageText()).toContain('R$ 1.028,00');
    });

    it('deve apresentar as datas formatadas', async () => {

        await initialize();

        expect(pageText()).toContain('24/12/2026');
    });

    it('deve apresentar o agendamento registrado', async () => {

        await initialize();

        expect(pageText())
            .toContain('Agendamento registrado');
    });

    it('deve informar que não existe movimentação efetiva de recursos', async () => {

        await initialize();

        expect(pageText())
            .toContain('movimentação efetiva de recursos');
    });

    it('deve disponibilizar retorno ao extrato', async () => {

        await initialize();

        expect(pageText()).toContain('Voltar ao extrato');
    });

    it('deve disponibilizar novo agendamento', async () => {

        await initialize();

        expect(pageText()).toContain('Novo agendamento');
    });

    it.each([
        '',
        'abc',
        '123',
        '550e8400',
        '550e8400-e29b-41d4-a716-44665544000z',
    ])(
        'deve rejeitar identificador inválido: %s',
        async (id: string) => {

            routeParams.next(
                convertToParamMap({ id }),
            );

            await initialize();

            expect(transferService.findById)
                .not.toHaveBeenCalled();

            expect(component.operationError()?.code)
                .toBe('INVALID_PARAMETER');

            expect(component.transfer()).toBeNull();
            expect(component.isLoading()).toBe(false);
            expect(component.canRetry()).toBe(false);
        },
    );

    it('deve rejeitar rota sem identificador', async () => {

        routeParams.next(
            convertToParamMap({}),
        );

        await initialize();

        expect(transferService.findById)
            .not.toHaveBeenCalled();

        expect(component.operationError()?.status)
            .toBe(400);
    });

    it('deve aceitar identificador em maiúsculas', async () => {

        routeParams.next(
            convertToParamMap({
                id: transferId.toUpperCase(),
            }),
        );

        await initialize();

        expect(component.transfer()).toEqual(transfer);
        expect(component.operationError()).toBeNull();
    });

    it('deve rejeitar resposta com identificador diferente', async () => {

        transferService.findById.mockReturnValue(
            of(secondTransfer),
        );

        await initialize();

        expect(component.transfer()).toBeNull();

        expect(component.operationError()?.code)
            .toBe('INVALID_RESPONSE');
    });

    it('deve controlar o carregamento', () => {

        const response = new Subject<TransferResponse>();

        transferService.findById.mockReturnValue(response);

        fixture.detectChanges();

        expect(component.isLoading()).toBe(true);

        response.next(transfer);
        response.complete();

        expect(component.isLoading()).toBe(false);
        expect(component.transfer()).toEqual(transfer);
    });

    it('deve impedir atualização durante carregamento', () => {

        const response = new Subject<TransferResponse>();

        transferService.findById.mockReturnValue(response);

        fixture.detectChanges();

        component.reloadTransfer();

        expect(transferService.findById)
            .toHaveBeenCalledTimes(1);

        response.complete();
    });

    it('deve atualizar a transferência', async () => {

        await initialize();

        component.reloadTransfer();

        expect(transferService.findById)
            .toHaveBeenCalledTimes(2);

        expect(component.transfer()).toEqual(transfer);
    });

    it('deve tratar transferência não encontrada', async () => {

        const error = new ApiErrorModel(
            404,
            'TRANSFER_NOT_FOUND',
            'Transferência não encontrada',
            'Agendamento inexistente.',
        );

        transferService.findById.mockReturnValue(
            throwError(() => error),
        );

        await initialize();

        expect(component.operationError()).toBe(error);
        expect(component.transfer()).toBeNull();
        expect(component.canRetry()).toBe(false);

        expect(pageText())
            .toContain('Transferência não encontrada');
    });

    it('deve permitir nova consulta após falha de rede', async () => {

        const error = new ApiErrorModel(
            0,
            'NETWORK_ERROR',
            'Falha de comunicação',
            'Servidor indisponível.',
        );

        transferService.findById.mockReturnValue(
            throwError(() => error),
        );

        await initialize();

        expect(component.canRetry()).toBe(true);

        transferService.findById.mockReturnValue(
            of(transfer),
        );

        component.reloadTransfer();

        expect(component.operationError()).toBeNull();
        expect(component.transfer()).toEqual(transfer);
    });

    it('deve permitir nova consulta após erro interno', async () => {

        transferService.findById.mockReturnValue(
            throwError(
                () => new ApiErrorModel(
                    500,
                    'INTERNAL_SERVER_ERROR',
                    'Erro interno',
                    'Falha temporária.',
                ),
            ),
        );

        await initialize();

        expect(component.canRetry()).toBe(true);
        expect(component.isLoading()).toBe(false);
    });

    it('deve tratar exceção inesperada', async () => {

        transferService.findById.mockReturnValue(
            throwError(
                () => new Error('Erro inesperado'),
            ),
        );

        await initialize();

        expect(component.operationError()?.code)
            .toBe('UNEXPECTED_ERROR');
    });

    it('não deve oferecer nova tentativa quando não houver erro', async () => {

        await initialize();

        expect(component.canRetry()).toBe(false);
    });

    it('deve consultar novo identificador quando a rota mudar', async () => {

        await initialize();

        transferService.findById.mockReturnValue(
            of(secondTransfer),
        );

        routeParams.next(
            convertToParamMap({
                id: secondId,
            }),
        );

        expect(transferService.findById)
            .toHaveBeenCalledWith(secondId);

        expect(component.transfer())
            .toEqual(secondTransfer);
    });

    it('não deve repetir a consulta para a mesma rota', async () => {

        await initialize();

        routeParams.next(
            convertToParamMap({
                id: transferId,
            }),
        );

        expect(transferService.findById)
            .toHaveBeenCalledTimes(1);
    });

    it('deve cancelar consulta anterior quando a rota mudar', () => {

        const firstResponse =
            new Subject<TransferResponse>();

        const secondResponse =
            new Subject<TransferResponse>();

        transferService.findById
            .mockReturnValueOnce(firstResponse)
            .mockReturnValueOnce(secondResponse);

        fixture.detectChanges();

        expect(firstResponse.observed).toBe(true);

        routeParams.next(
            convertToParamMap({
                id: secondId,
            }),
        );

        expect(firstResponse.observed).toBe(false);
        expect(secondResponse.observed).toBe(true);
        expect(component.isLoading()).toBe(true);

        firstResponse.next(transfer);

        secondResponse.next(secondTransfer);
        secondResponse.complete();

        expect(component.transfer())
            .toEqual(secondTransfer);

        expect(component.isLoading()).toBe(false);
    });

    it('deve remover os dados anteriores quando a rota se tornar inválida', async () => {

        await initialize();

        routeParams.next(
            convertToParamMap({
                id: 'invalid',
            }),
        );

        expect(component.transfer()).toBeNull();

        expect(component.operationError()?.status)
            .toBe(400);
    });

    it('deve cancelar a consulta ao destruir o componente', () => {

        const response = new Subject<TransferResponse>();

        transferService.findById.mockReturnValue(response);

        fixture.detectChanges();

        expect(response.observed).toBe(true);

        fixture.destroy();

        expect(response.observed).toBe(false);
    });

    it('deve formatar valores sem perda de precisão', () => {

        expect(
            component.formatMoney(
                '99999999999999999.99',
            ),
        ).toBe('R$ 99.999.999.999.999.999,99');
    });

    it('deve formatar datas sem conversão de fuso horário', () => {

        expect(component.formatDate('2026-12-24'))
            .toBe('24/12/2026');
    });
});
