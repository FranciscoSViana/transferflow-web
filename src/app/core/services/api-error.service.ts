import {
    Injectable,
} from '@angular/core';

import {
    HttpErrorResponse,
} from '@angular/common/http';

import {
    ApiErrorCode,
} from '../models/api-error-code.model';

import {
    ApiErrorModel,
} from '../models/api-error.model';

import {
    FieldErrorResponse,
} from '../models/field-error.response';

interface ApiErrorDefinition {

    readonly status: number;

    readonly title: string;

    readonly detail: string;
}

@Injectable({
    providedIn: 'root',
})
export class ApiErrorService {

    private readonly definitions:
        Record<ApiErrorCode, ApiErrorDefinition> = {

            VALIDATION_ERROR: {
                status: 400,
                title: 'Erro de validação',
                detail:
                    'Verifique os campos informados e tente novamente.',
            },

            INVALID_TRANSFER: {
                status: 400,
                title: 'Transferência inválida',
                detail:
                    'Os dados informados para a transferência são inválidos.',
            },

            INVALID_REQUEST_BODY: {
                status: 400,
                title: 'Requisição inválida',
                detail:
                    'Não foi possível processar os dados enviados.',
            },

            INVALID_PARAMETER: {
                status: 400,
                title: 'Parâmetro inválido',
                detail:
                    'Um ou mais parâmetros informados são inválidos.',
            },

            TRANSFER_NOT_FOUND: {
                status: 404,
                title: 'Transferência não encontrada',
                detail:
                    'O agendamento solicitado não foi encontrado.',
            },

            RESOURCE_NOT_FOUND: {
                status: 404,
                title: 'Recurso não encontrado',
                detail:
                    'O recurso solicitado não está disponível.',
            },

            METHOD_NOT_ALLOWED: {
                status: 405,
                title: 'Operação não permitida',
                detail:
                    'Esta operação não está disponível.',
            },

            NOT_ACCEPTABLE: {
                status: 406,
                title: 'Resposta não suportada',
                detail:
                    'Não foi possível obter uma resposta compatível.',
            },

            UNSUPPORTED_MEDIA_TYPE: {
                status: 415,
                title: 'Formato não suportado',
                detail:
                    'O formato dos dados enviados não é suportado.',
            },

            FEE_NOT_APPLICABLE: {
                status: 422,
                title: 'Taxa não aplicável',
                detail:
                    'Não existe taxa aplicável para a data informada. ' +
                    'Selecione uma data dentro do prazo permitido.',
            },

            INTERNAL_SERVER_ERROR: {
                status: 500,
                title: 'Erro interno',
                detail:
                    'Não foi possível concluir a operação. ' +
                    'Tente novamente mais tarde.',
            },
        };

    private readonly allowedFields:
        ReadonlySet<string> = new Set([
            'sourceAccount',
            'destinationAccount',
            'transferAmount',
            'transferDate',
        ]);

    normalize(error: unknown): ApiErrorModel {

        if (error instanceof ApiErrorModel) {

            return error;
        }

        if (error instanceof HttpErrorResponse) {

            return this.normalizeHttpError(error);
        }

        return new ApiErrorModel(
            0,
            'UNEXPECTED_ERROR',
            'Erro inesperado',
            'Não foi possível concluir a operação.',
        );
    }

    invalidResponse(): ApiErrorModel {

        return new ApiErrorModel(
            0,
            'INVALID_RESPONSE',
            'Resposta inválida',
            'O servidor retornou uma resposta incompatível.',
        );
    }

    private normalizeHttpError(
        error: HttpErrorResponse,
    ): ApiErrorModel {

        if (error.status === 0) {

            return new ApiErrorModel(
                0,
                'NETWORK_ERROR',
                'Falha de comunicação',
                'Não foi possível comunicar-se com o servidor. ' +
                'Verifique sua conexão e tente novamente.',
            );
        }

        if (error.status >= 500) {

            return this.fromDefinition(
                error.status,
                'INTERNAL_SERVER_ERROR',
            );
        }

        if (
            error.status >= 200 &&
            error.status < 300
        ) {

            return this.invalidResponse();
        }

        const body = this.readBody(error.error);

        const code = body?.['code'];

        if (this.isKnownCode(code)) {

            const definition = this.definitions[code];

            if (definition.status === error.status) {

                const fieldErrors =
                    code === 'VALIDATION_ERROR'
                        ? this.readFieldErrors(body?.['errors'])
                        : [];

                return this.fromDefinition(
                    error.status,
                    code,
                    fieldErrors,
                );
            }
        }

        return this.fromHttpStatus(error.status);
    }

    private readBody(
        body: unknown,
    ): Record<string, unknown> | null {

        let parsed: unknown = body;

        if (typeof body === 'string') {

            try {

                parsed = JSON.parse(body);

            } catch {

                return null;
            }
        }

        if (
            parsed === null ||
            typeof parsed !== 'object' ||
            Array.isArray(parsed)
        ) {

            return null;
        }

        return parsed as Record<string, unknown>;
    }

    private readFieldErrors(
        value: unknown,
    ): readonly FieldErrorResponse[] {

        if (!Array.isArray(value)) {

            return [];
        }

        const result: FieldErrorResponse[] = [];

        for (const item of value.slice(0, 20)) {

            if (
                item === null ||
                typeof item !== 'object' ||
                Array.isArray(item)
            ) {

                continue;
            }

            const field: unknown = item.field;

            const message: unknown = item.message;

            if (
                typeof field !== 'string' ||
                !this.allowedFields.has(field) ||
                typeof message !== 'string' ||
                message.trim().length === 0 ||
                message.length > 300
            ) {

                continue;
            }

            result.push({
                field,
                message: message.trim(),
            });
        }

        return result;
    }

    private isKnownCode(
        value: unknown,
    ): value is ApiErrorCode {

        return typeof value === 'string' &&
            Object.prototype.hasOwnProperty.call(
                this.definitions,
                value,
            );
    }

    private fromDefinition(
        status: number,
        code: ApiErrorCode,
        fieldErrors: readonly FieldErrorResponse[] = [],
    ): ApiErrorModel {

        const definition = this.definitions[code];

        return new ApiErrorModel(
            status,
            code,
            definition.title,
            definition.detail,
            fieldErrors,
        );
    }

    private fromHttpStatus(
        status: number,
    ): ApiErrorModel {

        switch (status) {

            case 400:
                return this.fromDefinition(
                    status,
                    'INVALID_PARAMETER',
                );

            case 404:
                return this.fromDefinition(
                    status,
                    'RESOURCE_NOT_FOUND',
                );

            case 405:
                return this.fromDefinition(
                    status,
                    'METHOD_NOT_ALLOWED',
                );

            case 406:
                return this.fromDefinition(
                    status,
                    'NOT_ACCEPTABLE',
                );

            case 415:
                return this.fromDefinition(
                    status,
                    'UNSUPPORTED_MEDIA_TYPE',
                );

            case 422:
                return this.fromDefinition(
                    status,
                    'FEE_NOT_APPLICABLE',
                );

            default:
                return new ApiErrorModel(
                    status,
                    'UNEXPECTED_ERROR',
                    'Falha na operação',
                    'Não foi possível concluir a solicitação.',
                );
        }
    }
}
