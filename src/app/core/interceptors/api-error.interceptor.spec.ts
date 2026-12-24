import {
    TestBed,
} from '@angular/core/testing';

import {
    HttpClient,
    HttpErrorResponse,
    provideHttpClient,
    withInterceptors,
} from '@angular/common/http';

import {
    HttpTestingController,
    provideHttpClientTesting,
} from '@angular/common/http/testing';

import {
    apiErrorInterceptor,
} from './api-error.interceptor';

import {
    ApiErrorModel,
} from '../models/api-error.model';

describe('ApiErrorInterceptor', () => {

    let http: HttpClient;

    let controller: HttpTestingController;

    const endpoint = '/api/v1/transfers';

    beforeEach(() => {

        TestBed.configureTestingModule({

            providers: [

                provideHttpClient(
                    withInterceptors([
                        apiErrorInterceptor,
                    ]),
                ),

                provideHttpClientTesting(),
            ],
        });

        http = TestBed.inject(HttpClient);

        controller = TestBed.inject(
            HttpTestingController,
        );
    });

    afterEach(() => {

        controller.verify();
    });

    it('deve preservar resposta bem-sucedida', () => {

        let result: unknown;

        http.get(endpoint).subscribe(
            (response: unknown) => {

                result = response;
            },
        );

        controller.expectOne(endpoint)
            .flush([]);

        expect(result).toEqual([]);
    });

    it('deve preservar resposta textual', () => {

        let result: string | undefined;

        http.get(endpoint, {
            responseType: 'text',
        }).subscribe(
            (response: string) => {

                result = response;
            },
        );

        controller.expectOne(endpoint)
            .flush('[]');

        expect(result).toBe('[]');
    });

    it('deve normalizar erro 422 textual', () => {

        let result: ApiErrorModel | undefined;

        http.post(
            `${endpoint}/simulation`,
            '{}',
            {
                responseType: 'text',
            },
        ).subscribe({

            error: (error: ApiErrorModel) => {

                result = error;
            },
        });

        controller.expectOne(
            `${endpoint}/simulation`,
        ).flush(
            '{"code":"FEE_NOT_APPLICABLE"}',
            {
                status: 422,
                statusText: 'Unprocessable Entity',
            },
        );

        expect(result).toBeInstanceOf(ApiErrorModel);

        expect(result?.code).toBe('FEE_NOT_APPLICABLE');
    });

    it('deve normalizar erro 404', () => {

        let result: ApiErrorModel | undefined;

        http.get(`${endpoint}/unknown`)
            .subscribe({

                error: (error: ApiErrorModel) => {

                    result = error;
                },
            });

        controller.expectOne(
            `${endpoint}/unknown`,
        ).flush(
            {
                code: 'TRANSFER_NOT_FOUND',
            },
            {
                status: 404,
                statusText: 'Not Found',
            },
        );

        expect(result?.status).toBe(404);

        expect(result?.code).toBe('TRANSFER_NOT_FOUND');
    });

    it('deve normalizar falha de rede', () => {

        let result: ApiErrorModel | undefined;

        http.get(endpoint).subscribe({

            error: (error: ApiErrorModel) => {

                result = error;
            },
        });

        controller.expectOne(endpoint)
            .error(new ProgressEvent('error'));

        expect(result?.isNetworkError).toBe(true);
    });

    it('deve normalizar erro interno sem expor detalhes', () => {

        let result: ApiErrorModel | undefined;

        http.get(endpoint).subscribe({

            error: (error: ApiErrorModel) => {

                result = error;
            },
        });

        controller.expectOne(endpoint).flush(
            {
                detail: 'SQLException: sensitive-data',
            },
            {
                status: 500,
                statusText: 'Internal Server Error',
            },
        );

        expect(result?.isServerError).toBe(true);

        expect(result?.detail)
            .not.toContain('sensitive-data');
    });

    it('não deve repetir automaticamente uma criação', () => {

        let result: ApiErrorModel | undefined;

        http.post(endpoint, {}).subscribe({

            error: (error: ApiErrorModel) => {

                result = error;
            },
        });

        controller.expectOne(endpoint).flush(
            {},
            {
                status: 503,
                statusText: 'Service Unavailable',
            },
        );

        expect(result?.status).toBe(503);

        controller.expectNone(endpoint);
    });

    it.each([
        '/assets/config.json',
        '/api/v10/transfers',
        'https://example.com/api/v1/transfers',
    ])(
        'não deve interceptar URL externa à API: %s',
        (url: string) => {

            let result: unknown;

            http.get(url).subscribe({

                error: (error: unknown) => {

                    result = error;
                },
            });

            controller.expectOne(url).flush(
                {},
                {
                    status: 404,
                    statusText: 'Not Found',
                },
            );

            expect(result)
                .toBeInstanceOf(HttpErrorResponse);

            expect(result)
                .not.toBeInstanceOf(ApiErrorModel);
        },
    );

    it('deve preservar erros de validação por campo', () => {

        let result: ApiErrorModel | undefined;

        http.post(endpoint, {}).subscribe({

            error: (error: ApiErrorModel) => {

                result = error;
            },
        });

        controller.expectOne(endpoint).flush(
            {
                code: 'VALIDATION_ERROR',
                errors: [
                    {
                        field: 'transferAmount',
                        message: 'Valor inválido.',
                    },
                ],
            },
            {
                status: 400,
                statusText: 'Bad Request',
            },
        );

        expect(
            result?.getFieldMessages('transferAmount'),
        ).toEqual(['Valor inválido.']);
    });
});
