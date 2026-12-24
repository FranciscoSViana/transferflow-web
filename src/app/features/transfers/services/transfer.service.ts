import {
  Injectable,
  inject,
} from '@angular/core';

import {
  HttpClient,
  HttpHeaders,
} from '@angular/common/http';

import {
  catchError,
  defer,
  map,
  Observable,
  throwError,
} from 'rxjs';

import {
  environment,
} from '../../../../environments/environment';

import {
  ApiErrorService,
} from '../../../core/services/api-error.service';

import {
  CreateTransferRequest,
} from '../models/create-transfer.request';

import {
  SimulateTransferFeeRequest,
} from '../models/simulate-transfer-fee.request';

import {
  TransferResponse,
} from '../models/transfer.response';

import {
  TransferFeeSimulationResponse,
} from '../models/transfer-fee-simulation.response';

import {
  TransferJsonMapper,
} from '../mappers/transfer-json.mapper';

@Injectable({
  providedIn: 'root',
})
export class TransferService {

  private readonly http: HttpClient =
    inject(HttpClient);

  private readonly mapper: TransferJsonMapper =
    inject(TransferJsonMapper);

  private readonly apiErrorService: ApiErrorService =
    inject(ApiErrorService);

  private readonly endpoint: string =
    `${environment.apiBaseUrl}/transfers`;

  private readonly headers: HttpHeaders =
    new HttpHeaders({
      'Content-Type': 'application/json',
      Accept: 'application/json, application/problem+json',
    });

  create(
    request: CreateTransferRequest,
  ): Observable<TransferResponse> {

    return defer(() => {

      const body: string =
        this.mapper.serializeCreate(request);

      return this.http.post(
        this.endpoint,
        body,
        {
          headers: this.headers,
          responseType: 'text',
        },
      ).pipe(
        map((response: string) =>
          this.deserializeResponse(
            () => this.mapper.deserializeTransfer(response),
          ),
        ),
      );

    }).pipe(
      catchError((error: unknown) =>
        this.normalizeError(error),
      ),
    );
  }

  simulate(
    request: SimulateTransferFeeRequest,
  ): Observable<TransferFeeSimulationResponse> {

    return defer(() => {

      const body: string =
        this.mapper.serializeSimulation(request);

      return this.http.post(
        `${this.endpoint}/simulation`,
        body,
        {
          headers: this.headers,
          responseType: 'text',
        },
      ).pipe(
        map((response: string) =>
          this.deserializeResponse(
            () => this.mapper.deserializeSimulation(response),
          ),
        ),
      );

    }).pipe(
      catchError((error: unknown) =>
        this.normalizeError(error),
      ),
    );
  }

  findAll(): Observable<readonly TransferResponse[]> {

    return this.http.get(
      this.endpoint,
      {
        headers: this.headers,
        responseType: 'text',
      },
    ).pipe(
      map((response: string) =>
        this.deserializeResponse(
          () => this.mapper.deserializeTransfers(response),
        ),
      ),
      catchError((error: unknown) =>
        this.normalizeError(error),
      ),
    );
  }

  findById(
    id: string,
  ): Observable<TransferResponse> {

    return this.http.get(
      `${this.endpoint}/${encodeURIComponent(id)}`,
      {
        headers: this.headers,
        responseType: 'text',
      },
    ).pipe(
      map((response: string) =>
        this.deserializeResponse(
          () => this.mapper.deserializeTransfer(response),
        ),
      ),
      catchError((error: unknown) =>
        this.normalizeError(error),
      ),
    );
  }

  private deserializeResponse<T>(
    deserialize: () => T,
  ): T {

    try {

      return deserialize();

    } catch {

      throw this.apiErrorService.invalidResponse();
    }
  }

  private normalizeError(
    error: unknown,
  ): Observable<never> {

    return throwError(
      () => this.apiErrorService.normalize(error),
    );
  }
}
