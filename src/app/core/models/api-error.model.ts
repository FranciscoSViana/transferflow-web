import {
    ApiErrorCode,
} from './api-error-code.model';

import {
    FieldErrorResponse,
} from './field-error.response';

export type ClientErrorCode =
    | ApiErrorCode
    | 'NETWORK_ERROR'
    | 'INVALID_RESPONSE'
    | 'UNEXPECTED_ERROR';

export class ApiErrorModel extends Error {

    readonly status: number;

    readonly code: ClientErrorCode;

    readonly title: string;

    readonly detail: string;

    readonly fieldErrors:
        readonly FieldErrorResponse[];

    constructor(
        status: number,
        code: ClientErrorCode,
        title: string,
        detail: string,
        fieldErrors: readonly FieldErrorResponse[] = [],
    ) {

        super(detail);

        this.name = 'ApiErrorModel';

        this.status = status;

        this.code = code;

        this.title = title;

        this.detail = detail;

        this.fieldErrors = Object.freeze(
            fieldErrors.map(
                (fieldError: FieldErrorResponse) =>
                    Object.freeze({
                        field: fieldError.field,
                        message: fieldError.message,
                    }),
            ),
        );
    }

    get isNetworkError(): boolean {

        return this.code === 'NETWORK_ERROR';
    }

    get isValidationError(): boolean {

        return this.code === 'VALIDATION_ERROR';
    }

    get isFeeNotApplicable(): boolean {

        return this.code === 'FEE_NOT_APPLICABLE';
    }

    get isServerError(): boolean {

        return this.status >= 500 &&
            this.status <= 599;
    }

    getFieldMessages(
        field: string,
    ): readonly string[] {

        return this.fieldErrors
            .filter(
                (fieldError: FieldErrorResponse) =>
                    fieldError.field === field,
            )
            .map(
                (fieldError: FieldErrorResponse) =>
                    fieldError.message,
            );
    }
}
