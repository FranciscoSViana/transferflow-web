import { ApiErrorCode } from './api-error-code.model';
import { FieldErrorResponse } from './field-error.response';

export interface ApiErrorResponse {
    readonly type: string;
    readonly title: string;
    readonly status: number;
    readonly detail: string;
    readonly instance: string;
    readonly code: ApiErrorCode;
    readonly errors?: readonly FieldErrorResponse[];
}
