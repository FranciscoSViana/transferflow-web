import {
    HttpErrorResponse,
} from '@angular/common/http';

import {
    ApiErrorService,
} from './api-error.service';

import {
    ApiErrorModel,
} from '../models/api-error.model';

import {
    ApiErrorCode,
} from '../models/api-error-code.model';

describe('ApiErrorService', () => {

    let service: ApiErrorService;

    function httpError(
        status: number,
        body: unknown = null,
    ): HttpErrorResponse {

        return new HttpErrorResponse({
            status,
            error: body,
            statusText: 'HTTP Error',
        });
    }

    beforeEach(() => {

        service = new ApiErrorService();
    });

    it('deve criar o serviço', () => {

        expect(service).toBeTruthy();
    });

    it.each([
        [400, 'VALIDATION_ERROR'],
        [400, 'INVALID_TRANSFER'],
        [400, 'INVALID_REQUEST_BODY'],
        [400, 'INVALID_PARAMETER'],
        [404, 'TRANSFER_NOT_FOUND'],
        [404, 'RESOURCE_NOT_FOUND'],
        [405, 'METHOD_NOT_ALLOWED'],
        [406, 'NOT_ACCEPTABLE'],
        [415, 'UNSUPPORTED_MEDIA_TYPE'],
        [422, 'FEE_NOT_APPLICABLE'],
        [500, 'INTERNAL_SERVER_ERROR'],
    ] as readonly (
        readonly [number, ApiErrorCode]
    )[])(
        'deve normalizar status %s e código %s',
        (status: number, code: ApiErrorCode) => {

            const result = service.normalize(
                httpError(status, { code }),
            );

            expect(result.status).toBe(status);

            expect(result.code).toBe(code);

            expect(result).toBeInstanceOf(ApiErrorModel);
        },
    );

    it('deve interpretar corpo JSON textual', () => {

        const result = service.normalize(
            httpError(
                422,
                '{"code":"FEE_NOT_APPLICABLE"}',
            ),
        );

        expect(result.isFeeNotApplicable).toBe(true);
    });

    it('deve normalizar falha de rede', () => {

        const result = service.normalize(
            httpError(0),
        );

        expect(result.code).toBe('NETWORK_ERROR');

        expect(result.isNetworkError).toBe(true);
    });

    it('deve preservar erro já normalizado', () => {

        const error = new ApiErrorModel(
            400,
            'INVALID_TRANSFER',
            'Transferência inválida',
            'Dados inválidos.',
        );

        expect(service.normalize(error)).toBe(error);
    });

    it('deve normalizar exceção desconhecida', () => {

        const result = service.normalize(
            new Error('Informação interna'),
        );

        expect(result.code).toBe('UNEXPECTED_ERROR');

        expect(result.detail)
            .not.toContain('Informação interna');
    });

    it('deve criar erro de resposta inválida', () => {

        expect(service.invalidResponse().code)
            .toBe('INVALID_RESPONSE');
    });

    it('deve interpretar falha de parsing HTTP', () => {

        const result = service.normalize(
            httpError(200),
        );

        expect(result.code).toBe('INVALID_RESPONSE');
    });

    it('deve preservar erros válidos por campo', () => {

        const result = service.normalize(
            httpError(400, {

                code: 'VALIDATION_ERROR',

                errors: [
                    {
                        field: 'sourceAccount',
                        message: 'Conta inválida.',
                    },
                    {
                        field: 'transferAmount',
                        message: 'Valor inválido.',
                    },
                ],
            }),
        );

        expect(result.isValidationError).toBe(true);

        expect(result.fieldErrors).toHaveLength(2);

        expect(
            result.getFieldMessages('sourceAccount'),
        ).toEqual(['Conta inválida.']);
    });

    it('deve ignorar campos desconhecidos', () => {

        const result = service.normalize(
            httpError(400, {

                code: 'VALIDATION_ERROR',

                errors: [
                    {
                        field: 'password',
                        message: 'Informação indevida.',
                    },
                    {
                        field: 'transferDate',
                        message: 'Data inválida.',
                    },
                ],
            }),
        );

        expect(result.fieldErrors).toEqual([
            {
                field: 'transferDate',
                message: 'Data inválida.',
            },
        ]);
    });

    it('deve ignorar erros por campo malformados', () => {

        const result = service.normalize(
            httpError(400, {

                code: 'VALIDATION_ERROR',

                errors: [
                    null,
                    'erro',
                    {},
                    {
                        field: 'transferAmount',
                        message: 100,
                    },
                    {
                        field: 'transferAmount',
                        message: '',
                    },
                ],
            }),
        );

        expect(result.fieldErrors).toEqual([]);
    });

    it('deve limitar a quantidade de erros', () => {

        const result = service.normalize(
            httpError(400, {

                code: 'VALIDATION_ERROR',

                errors: Array.from(
                    { length: 30 },
                    () => ({
                        field: 'transferAmount',
                        message: 'Valor inválido.',
                    }),
                ),
            }),
        );

        expect(result.fieldErrors).toHaveLength(20);
    });

    it('deve rejeitar mensagens excessivamente longas', () => {

        const result = service.normalize(
            httpError(400, {

                code: 'VALIDATION_ERROR',

                errors: [
                    {
                        field: 'transferAmount',
                        message: 'x'.repeat(301),
                    },
                ],
            }),
        );

        expect(result.fieldErrors).toEqual([]);
    });

    it('deve ignorar detalhes internos do servidor', () => {

        const result = service.normalize(
            httpError(500, {

                code: 'INTERNAL_SERVER_ERROR',

                detail: 'SQLException: password=secret',

                stackTrace: 'com.transferflowapi.Exception',
            }),
        );

        expect(result.isServerError).toBe(true);

        expect(result.detail).not.toContain('secret');

        expect(result.detail).not.toContain('SQLException');
    });

    it('deve utilizar o status HTTP real', () => {

        const result = service.normalize(
            httpError(500, {

                status: 400,

                code: 'VALIDATION_ERROR',
            }),
        );

        expect(result.status).toBe(500);

        expect(result.code).toBe('INTERNAL_SERVER_ERROR');
    });

    it('deve rejeitar código incompatível com o status', () => {

        const result = service.normalize(
            httpError(404, {

                code: 'FEE_NOT_APPLICABLE',
            }),
        );

        expect(result.code).toBe('RESOURCE_NOT_FOUND');
    });

    it.each([
        null,
        '',
        '<html>Erro interno</html>',
        '{invalid',
        [],
        100,
        { code: 'UNKNOWN_ERROR' },
        { code: '__proto__' },
    ])(
        'deve tratar corpo inválido ou desconhecido',
        (body: unknown) => {

            const result = service.normalize(
                httpError(400, body),
            );

            expect(result.code).toBe('INVALID_PARAMETER');
        },
    );

    it.each([
        [400, 'INVALID_PARAMETER'],
        [404, 'RESOURCE_NOT_FOUND'],
        [405, 'METHOD_NOT_ALLOWED'],
        [406, 'NOT_ACCEPTABLE'],
        [415, 'UNSUPPORTED_MEDIA_TYPE'],
        [422, 'FEE_NOT_APPLICABLE'],
        [503, 'INTERNAL_SERVER_ERROR'],
        [429, 'UNEXPECTED_ERROR'],
    ] as const)(
        'deve tratar status %s sem corpo',
        (status: number, code: string) => {

            const result = service.normalize(
                httpError(status),
            );

            expect(result.code).toBe(code);

            expect(result.status).toBe(status);
        },
    );

    it('deve retornar lista vazia para campo sem erro', () => {

        const result = service.normalize(
            httpError(400),
        );

        expect(
            result.getFieldMessages('transferDate'),
        ).toEqual([]);
    });

    it('deve proteger os erros contra alteração', () => {

        const result = service.normalize(
            httpError(400, {

                code: 'VALIDATION_ERROR',

                errors: [
                    {
                        field: 'transferAmount',
                        message: 'Valor inválido.',
                    },
                ],
            }),
        );

        expect(Object.isFrozen(result.fieldErrors))
            .toBe(true);

        expect(Object.isFrozen(result.fieldErrors[0]))
            .toBe(true);
    });
});
