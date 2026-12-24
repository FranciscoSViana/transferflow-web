import {
    TestBed,
} from '@angular/core/testing';

import {
    provideHttpClient,
} from '@angular/common/http';

import {
    HttpTestingController,
    provideHttpClientTesting,
} from '@angular/common/http/testing';

import {
    firstValueFrom,
    Observable,
} from 'rxjs';

import {
    ApiErrorModel,
} from '../../../core/models/api-error.model';

import {
    CreateTransferRequest,
} from '../models/create-transfer.request';

import {
    SimulateTransferFeeRequest,
} from '../models/simulate-transfer-fee.request';

import {
    TransferService,
} from './transfer.service';

describe('TransferServiceErrors', () => {

    let service: TransferService;

    let httpTesting: HttpTestingController;

    const endpoint: string =
        '/api/v1/transfers';

    const transferId: string =
        '550e8400-e29b-41d4-a716-446655440000';

    const createRequest: CreateTransferRequest = {
        sourceAccount: '0000000001',
        destinationAccount: '0000000002',
        transferAmount: '1000.00',
        transferDate: '2026-12-24',
    };

    const simulationRequest: SimulateTransferFeeRequest = {
        transferAmount: '1000.00',
        transferDate: '2026-12-24',
    };

    beforeEach(() => {

        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
            ],
        });

        service = TestBed.inject(TransferService);

        httpTesting = TestBed.inject(
            HttpTestingController,
        );
    });

    afterEach(() => {

        httpTesting.verify();
    });

    function captureError<T>(
        observable: Observable<T>,
    ): Promise<unknown> {

        return firstValueFrom(observable).then(

            () => {
                throw new Error(
                    'Era esperado um erro na operação.',
                );
            },

            (error: unknown) => error,
        );
    }

    function expectInvalidResponse(
        error: unknown,
    ): void {

        expect(error).toBeInstanceOf(ApiErrorModel);

        expect(error).toMatchObject({
            code: 'INVALID_RESPONSE',
            title: 'Resposta inválida',
            detail:
                'O servidor retornou uma resposta incompatível.',
        });
    }

    it('deve normalizar JSON inválido na criação', async () => {

        const result = captureError(
            service.create(createRequest),
        );

        const request = httpTesting.expectOne(endpoint);

        expect(request.request.method).toBe('POST');

        request.flush('{invalid', {
            status: 201,
            statusText: 'Created',
        });

        expectInvalidResponse(await result);
    });

    it('deve normalizar estrutura inválida na criação', async () => {

        const result = captureError(
            service.create(createRequest),
        );

        httpTesting.expectOne(endpoint).flush('{}', {
            status: 201,
            statusText: 'Created',
        });

        expectInvalidResponse(await result);
    });

    it('deve normalizar JSON inválido na simulação', async () => {

        const result = captureError(
            service.simulate(simulationRequest),
        );

        httpTesting.expectOne(
            `${endpoint}/simulation`,
        ).flush('{invalid');

        expectInvalidResponse(await result);
    });

    it('deve normalizar estrutura inválida na simulação', async () => {

        const result = captureError(
            service.simulate(simulationRequest),
        );

        httpTesting.expectOne(
            `${endpoint}/simulation`,
        ).flush('{}');

        expectInvalidResponse(await result);
    });

    it('deve normalizar JSON inválido no extrato', async () => {

        const result = captureError(
            service.findAll(),
        );

        httpTesting.expectOne(endpoint)
            .flush('{invalid');

        expectInvalidResponse(await result);
    });

    it('deve rejeitar extrato que não seja uma lista', async () => {

        const result = captureError(
            service.findAll(),
        );

        httpTesting.expectOne(endpoint)
            .flush('{}');

        expectInvalidResponse(await result);
    });

    it('deve rejeitar registro inválido no extrato', async () => {

        const result = captureError(
            service.findAll(),
        );

        httpTesting.expectOne(endpoint)
            .flush('[{}]');

        expectInvalidResponse(await result);
    });

    it('deve normalizar JSON inválido nos detalhes', async () => {

        const result = captureError(
            service.findById(transferId),
        );

        httpTesting.expectOne(
            `${endpoint}/${transferId}`,
        ).flush('{invalid');

        expectInvalidResponse(await result);
    });

    it('deve normalizar estrutura inválida nos detalhes', async () => {

        const result = captureError(
            service.findById(transferId),
        );

        httpTesting.expectOne(
            `${endpoint}/${transferId}`,
        ).flush('{}');

        expectInvalidResponse(await result);
    });

    it('deve normalizar falha de rede', async () => {

        const result = captureError(
            service.findAll(),
        );

        httpTesting.expectOne(endpoint)
            .error(new ProgressEvent('error'));

        expect(await result).toMatchObject({
            status: 0,
            code: 'NETWORK_ERROR',
        });
    });

    it('deve preservar o código de taxa não aplicável', async () => {

        const result = captureError(
            service.simulate(simulationRequest),
        );

        httpTesting.expectOne(
            `${endpoint}/simulation`,
        ).flush(
            '{"code":"FEE_NOT_APPLICABLE"}',
            {
                status: 422,
                statusText: 'Unprocessable Entity',
            },
        );

        expect(await result).toMatchObject({
            status: 422,
            code: 'FEE_NOT_APPLICABLE',
        });
    });

    it('deve preservar transferência não encontrada', async () => {

        const result = captureError(
            service.findById(transferId),
        );

        httpTesting.expectOne(
            `${endpoint}/${transferId}`,
        ).flush(
            '{"code":"TRANSFER_NOT_FOUND"}',
            {
                status: 404,
                statusText: 'Not Found',
            },
        );

        expect(await result).toMatchObject({
            status: 404,
            code: 'TRANSFER_NOT_FOUND',
        });
    });

    it('deve proteger informações internas do servidor', async () => {

        const result = captureError(
            service.findAll(),
        );

        httpTesting.expectOne(endpoint).flush(
            '{"detail":"SQLException: password=secret"}',
            {
                status: 500,
                statusText: 'Internal Server Error',
            },
        );

        const error = await result;

        expect(error).toBeInstanceOf(ApiErrorModel);

        expect(error).toMatchObject({
            status: 500,
            code: 'INTERNAL_SERVER_ERROR',
        });

        expect((error as ApiErrorModel).detail)
            .not.toContain('secret');
    });

    it('não deve repetir automaticamente um agendamento', async () => {

        const result = captureError(
            service.create(createRequest),
        );

        httpTesting.expectOne(endpoint).flush('{}', {
            status: 201,
            statusText: 'Created',
        });

        expectInvalidResponse(await result);

        httpTesting.expectNone(endpoint);
    });
});
