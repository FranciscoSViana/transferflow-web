import {
    inject,
} from '@angular/core';

import {
    HttpInterceptorFn,
} from '@angular/common/http';

import {
    catchError,
    throwError,
} from 'rxjs';

import {
    ApiErrorService,
} from '../services/api-error.service';

import {
    environment,
} from '../../../environments/environment';

export const apiErrorInterceptor:
    HttpInterceptorFn = (request, next) => {

        const apiErrorService: ApiErrorService =
            inject(ApiErrorService);

        const configuredApiBaseUrl: string =
            environment.apiBaseUrl;

        let apiBaseEnd = configuredApiBaseUrl.length;

        while (
            apiBaseEnd > 0 &&
            configuredApiBaseUrl.charAt(apiBaseEnd - 1) === '/'
        ) {
            apiBaseEnd--;
        }

        const apiBaseUrl: string =
            configuredApiBaseUrl.slice(0, apiBaseEnd);

        const requestPath: string =
            request.url.split(/[?#]/, 1)[0];

        const isApiRequest: boolean =
            requestPath === apiBaseUrl ||
            requestPath.startsWith(`${apiBaseUrl}/`);

        if (!isApiRequest) {

            return next(request);
        }

        return next(request).pipe(

            catchError((error: unknown) => {

                return throwError(
                    () => apiErrorService.normalize(error),
                );
            }),
        );
    };
    